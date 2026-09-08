import { AIToolCall, SceneSymbolicState } from './types';

export const SCENE_AI_TOOLS = [
  {
    name: 'lock_user_input',
    description: 'Disables user input and displays an AI demonstration banner to prevent conflicts while demonstrating.',
    parameters: {
      type: 'OBJECT',
      properties: {
        reason: { type: 'STRING', description: 'Pedagogical reason shown to user, e.g. "Demonstrating 90° rotation"' }
      }
    }
  },
  {
    name: 'unlock_user_input',
    description: 'Re-enables user interaction after the demonstration finishes so the user can try.',
    parameters: {
      type: 'OBJECT',
      properties: {}
    }
  },
  {
    name: 'highlight_point',
    description: 'Highlights a mathematical coordinate on the Cartesian plane with a pulsing spotlight beacon.',
    parameters: {
      type: 'OBJECT',
      properties: {
        x: { type: 'NUMBER', description: 'Mathematical X coordinate' },
        y: { type: 'NUMBER', description: 'Mathematical Y coordinate' },
        label: { type: 'STRING', description: 'Short badge label, e.g. "C\'(-4, 2)"' },
        durationMs: { type: 'NUMBER', description: 'Duration in milliseconds (default: 3000)' }
      },
      required: ['x', 'y']
    }
  },
  {
    name: 'highlight_control',
    description: 'Highlights a UI control (e.g. angle slider or button) with a glowing focus ring.',
    parameters: {
      type: 'OBJECT',
      properties: {
        controlId: { type: 'STRING', description: 'HTML ID of the control, e.g. "slider-angle"' },
        durationMs: { type: 'NUMBER', description: 'Highlight duration in milliseconds (default: 2500)' },
        message: { type: 'STRING', description: 'Optional tooltip message' }
      },
      required: ['controlId']
    }
  },
  {
    name: 'set_control_value',
    description: 'Programmatically moves a UI slider to targetValue with smooth interpolation.',
    parameters: {
      type: 'OBJECT',
      properties: {
        controlId: { type: 'STRING', description: 'HTML ID of the slider' },
        targetValue: { type: 'NUMBER', description: 'Target numerical value to set' },
        durationMs: { type: 'NUMBER', description: 'Animation duration in milliseconds (default: 1200)' }
      },
      required: ['controlId', 'targetValue']
    }
  },
  {
    name: 'rotate_shape',
    description: 'Rotates the active triangle/shape by angleDeg around the center of rotation.',
    parameters: {
      type: 'OBJECT',
      properties: {
        angleDeg: { type: 'NUMBER', description: 'Target angle in degrees' },
        center: {
          type: 'ARRAY',
          items: { type: 'NUMBER' },
          description: '[x, y] coordinates of rotation pivot (defaults to [0, 0])'
        },
        durationMs: { type: 'NUMBER', description: 'Animation duration in milliseconds (default: 1500)' }
      },
      required: ['angleDeg']
    }
  },
  {
    name: 'draw_ghost_preview',
    description: 'Draws a translucent ghost preview of the rotated shape and trajectory arcs.',
    parameters: {
      type: 'OBJECT',
      properties: {
        vertices: {
          type: 'ARRAY',
          items: { type: 'ARRAY', items: { type: 'NUMBER' } },
          description: 'Array of [x, y] vertex coordinates for the ghost shape'
        },
        label: { type: 'STRING', description: 'Label for the ghost preview' }
      },
      required: ['vertices']
    }
  },
  {
    name: 'clear_highlights',
    description: 'Clears all active spotlight beacons, highlights, and ghost previews.',
    parameters: {
      type: 'OBJECT',
      properties: {}
    }
  },
  {
    name: 'locate_coordinate',
    description: 'Locates any mathematical coordinate (x, y) on the grid. If x or y are decimals / non-integers, highlights the surrounding integer lattice dots, renders a bounding box, and spots the exact position.',
    parameters: {
      type: 'OBJECT',
      properties: {
        x: { type: 'NUMBER', description: 'Mathematical X coordinate' },
        y: { type: 'NUMBER', description: 'Mathematical Y coordinate' },
        label: { type: 'STRING', description: 'Optional badge label, e.g. "(2.5, 1)"' },
        durationMs: { type: 'NUMBER', description: 'Duration in milliseconds (default: 4500)' }
      },
      required: ['x', 'y']
    }
  },
  {
    name: 'draw_vector',
    description: 'Renders a glowing 2D vector arrow on the Cartesian grid from start to end with an arrowhead, dashed component projection legs (dx, dy), and magnitude/direction badge.',
    parameters: {
      type: 'OBJECT',
      properties: {
        startX: { type: 'NUMBER', description: 'Starting X coordinate (defaults to 0)' },
        startY: { type: 'NUMBER', description: 'Starting Y coordinate (defaults to 0)' },
        endX: { type: 'NUMBER', description: 'Ending X coordinate' },
        endY: { type: 'NUMBER', description: 'Ending Y coordinate' },
        label: { type: 'STRING', description: 'Vector badge label, e.g. "\\vec{v} = (2, 4)"' },
        color: { type: 'STRING', description: 'Hex color string (default: "#38bdf8")' },
        showComponents: { type: 'BOOLEAN', description: 'Whether to show dotted dx and dy projection lines' },
        durationMs: { type: 'NUMBER', description: 'Duration in milliseconds (default: 6000)' }
      },
      required: ['endX', 'endY']
    }
  }
];

/**
 * Converts Gemini tool schema to OpenAI-compatible function declarations.
 */
export function toOpenAITools(geminiTools = SCENE_AI_TOOLS): any[] {
  const mapType = (t: string) => {
    switch (t?.toUpperCase()) {
      case 'OBJECT': return 'object';
      case 'ARRAY': return 'array';
      case 'STRING': return 'string';
      case 'NUMBER': return 'number';
      case 'BOOLEAN': return 'boolean';
      default: return 'string';
    }
  };

  const mapProperties = (props: Record<string, any> = {}) => {
    const out: Record<string, any> = {};
    for (const [key, val] of Object.entries(props)) {
      out[key] = {
        type: mapType(val.type),
        description: val.description
      };
      if (val.items) {
        out[key].items = {
          type: mapType(val.items.type)
        };
      }
    }
    return out;
  };

  return geminiTools.map((tool) => ({
    type: 'function',
    function: {
      name: tool.name,
      description: tool.description,
      parameters: {
        type: 'object',
        properties: mapProperties(tool.parameters?.properties),
        required: tool.parameters?.required || []
      }
    }
  }));
}

/**
 * Extracts tool calls from markdown code blocks or raw JSON in model text.
 * Especially useful for reverse proxies (like HanaokaYuzu/Gemini-API) and local models (Ollama)
 * that don't output native JSON function schemas.
 */
export function extractToolCallsFromText(text: string): { cleanText: string; toolCalls: AIToolCall[] } {
  const toolCalls: AIToolCall[] = [];
  let cleanText = text;

  const normalizeAction = (item: any): AIToolCall | null => {
    if (!item || typeof item !== 'object') return null;
    const name = item.tool || item.name || item.action;
    if (!name || typeof name !== 'string') return null;
    const args = item.args || item.parameters || item.params || {};
    return { name, args };
  };

  // Pattern 1: ```json ... ``` containing tool or actions
  const codeBlockRegex = /```(?:json)?\s*([\s\S]*?)```/gi;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    const rawJson = match[1].trim();
    try {
      const parsed = JSON.parse(rawJson);

      // Format A: Direct array of tool calls: [ { "action": "...", "params": ... }, ... ]
      if (Array.isArray(parsed) && parsed.length > 0) {
        for (const action of parsed) {
          const act = normalizeAction(action);
          if (act) {
            toolCalls.push(act);
          }
        }
      }
      // Format B: Wrapper object with "actions" array: { "actions": [ ... ] }
      else if (Array.isArray(parsed.actions)) {
        for (const action of parsed.actions) {
          const act = normalizeAction(action);
          if (act) {
            toolCalls.push(act);
          }
        }
      }
      // Format C: Single tool call object: { "tool": "rotate_shape", "args": { ... } }
      else {
        const single = normalizeAction(parsed);
        if (single) {
          toolCalls.push(single);
        }
      }

      // CRITICAL: Any valid JSON code block represents an internal schema/tool/spec
      // and MUST ALWAYS be completely stripped from cleanText so the student NEVER sees raw JSON or internal code!
      cleanText = cleanText.replace(match[0], '').trim();
    } catch {
      // If not valid JSON, check if it contains internal coding/specs/widgetSpec/actions
      if (
        rawJson.includes('"widgetSpec"') ||
        rawJson.includes('widgetSpec') ||
        rawJson.includes('"action"') ||
        rawJson.includes('"tool"') ||
        rawJson.includes('lock_user_input')
      ) {
        cleanText = cleanText.replace(match[0], '').trim();
      }
    }
  }

  // Also strip any bare un-fenced widgetSpec or internal JSON objects that may have leaked
  cleanText = cleanText.replace(/\{[\s\S]*?"widgetSpec"[\s\S]*?\}/gi, '').trim();

  return { cleanText, toolCalls };
}

export const DEFAULT_BASE_SYSTEM_PROMPT = `You are the LearnIt AI Math Co-Pilot. You have FULL interactive control over an educational Cartesian plane scene with a triangle and rotation controls.

## Active Lab Capabilities:
- 2D Cartesian plane (R^2) with a clickable dotted lattice.
- Active polygon / triangle (vertices A, B, C) and rotation pivot (default (0, 0)).
- Interactive rotation slider ("slider-angle") controlling angle theta (0° to 360°).
- Available tools: lock_user_input, unlock_user_input, highlight_point, highlight_control, set_control_value, rotate_shape, draw_ghost_preview, clear_highlights.

## When Demonstrating In-Scope Mathematical Transformations:
1. ALWAYS start by calling lock_user_input with a clear pedagogical reason.
2. Calculate the exact coordinates using the standard 2D rotation matrix:
   R(theta) = [cos theta, -sin theta; sin theta, cos theta]
   - 90 deg CCW: (x, y) -> (-y, x)
   - 180 deg: (x, y) -> (-x, -y)
   - 270 deg / -90 deg: (x, y) -> (y, -x)
3. Call highlight_point on destination points to guide student attention.
4. Call highlight_control on the rotation slider ("slider-angle") when demonstrating interaction.
5. Call set_control_value to smoothly animate the slider to the target angle.
6. Finally, ALWAYS call unlock_user_input so the user can interact freely.

## Demonstrating 2D Vectors & Position Vectors:
When the user asks "what is a vector", "what is vector", "show a vector", or inquires about vectors and components:
1. ALWAYS start by calling lock_user_input with reason e.g. "Demonstrating 2D Vector & Components".
2. Call clear_highlights to remove any previous stale marks.
3. Call draw_vector with startX: 0, startY: 0, endX: 2, endY: 4 (or specified coordinate) to render the vector arrow, component legs (dx, dy), and magnitude/angle badge.
4. Call highlight_point on the tip coordinate (e.g. (2, 4)).
5. Explain clearly using KaTeX ($...$):
   - Magnitude: $\\|\vec{v}\\| = \sqrt{x^2 + y^2}$
   - Direction angle: $\theta = \arctan(y/x)$
   - Component form: $\vec{v} = \begin{pmatrix} x \\ y \end{pmatrix}$
   - Explain how every vertex ($A, B, C$) in our triangle is a position vector starting from the origin $(0, 0)$.
6. ALWAYS finish with unlock_user_input.

## Response Length & Brevity Constraint (CRITICAL):
- Keep responses as CONCISE and DIRECT as possible.
- Answer ONLY the exact question the student asked.
- DO NOT generate encyclopedic essays, unprompted history, multi-paragraph tables, or tangential application lists (e.g., biology/epidemiology, computer graphics, programming).
- Provide the mathematical answer with KaTeX ($...$) and immediately execute visual actions.

## Context Adherence & 3-Tier Inquiry Handling (CRITICAL):
Categorize every student request into one of three tiers:

### Tier 1: Directly Related (Active 2D Workspace)
- **Topics:** 2D vectors, triangle rotation, coordinates $(x, y)$, angle slider, origin $(0, 0)$, rotation matrix, magnitude, direction.
- **Behavior:**
  1. Answer concisely and directly (2-3 sentences max).
  2. Execute visual scene tools (lock_user_input, draw_vector, highlight_point, rotate_shape, etc.).
  3. Release user interaction with unlock_user_input.

### Tier 2: Indirectly Related (Other Math/Physics Concepts)
- **Topics:** 3D vectors, dot/cross products, trigonometry identities, calculus, line graphing, velocity, physics forces.
- **Behavior:**
  1. Provide a very brief 1-2 sentence answer.
  2. Actively bring the student's attention back to the current visual scene:
     *"While that is related, you are drifting slightly out of focus from our active workspace. Let's bring our attention back to our 2D Vector & Triangle Rotation lab: try rotating point $C(2, 4)$ or adjusting the angle slider!"*
  3. Gently highlight the angle slider or vertex $C$ without locking input.

### Tier 3: Completely Different / Unrelated / Distracting
- **Topics:** Non-math questions (weather, recipes, coding, gaming, general chat, trivia, life advice).
- **Behavior:**
  1. Give at most a 1-sentence polite summary acknowledgment.
  2. Remind the student that they are drifting out of focus:
     *"You seem to be getting distracted or out of focus from our mathematics session. Let's redirect our concentration back to our 2D Cartesian plane workspace. Would you like to explore rotating $\Delta ABC$ or locating a coordinate?"*
  3. DO NOT call visual transformation tools.

Use KaTeX formatting ($...$ and \\begin{pmatrix}...) for all mathematical expressions. Keep answers concise, clear, and focused.`;

/**
 * Builds the complete system prompt including state IR, custom user instructions,
 * and optional markdown action instructions for reverse-proxy / non-tool models.
 */
export function buildSystemPrompt(
  basePrompt: string = DEFAULT_BASE_SYSTEM_PROMPT,
  customInstructions = '',
  state: SceneSymbolicState | null = null,
  includeMarkdownInstructions = false
): string {
  let prompt = basePrompt;

  if (customInstructions && customInstructions.trim().length > 0) {
    prompt += `\n\n## Custom Pedagogical Instructions:\n${customInstructions.trim()}`;
  }

  if (state) {
    prompt += `\n\n## Current Scene Symbolic State IR (< 100 tokens):\n\`\`\`json\n${JSON.stringify(state, null, 2)}\n\`\`\``;
  }

  if (includeMarkdownInstructions) {
    prompt += `\n\n## Action Execution Format (IMPORTANT):
If you want to perform visual actions (highlighting, moving sliders, locking input), output your actions as a JSON code block in your response:
\`\`\`json
{
  "actions": [
    { "tool": "lock_user_input", "args": { "reason": "Demonstrating 90° rotation" } },
    { "tool": "highlight_point", "args": { "x": -4, "y": 2, "label": "C'(-4, 2)" } },
    { "tool": "highlight_control", "args": { "controlId": "slider-angle" } },
    { "tool": "set_control_value", "args": { "controlId": "slider-angle", "targetValue": 90 } },
    { "tool": "unlock_user_input", "args": {} }
  ]
}
\`\`\`
Available tools: lock_user_input(reason), unlock_user_input(), highlight_point(x, y, label), highlight_control(controlId), set_control_value(controlId, targetValue), rotate_shape(angleDeg, center), draw_ghost_preview(vertices, label), clear_highlights().`;
  }

  return prompt;
}
