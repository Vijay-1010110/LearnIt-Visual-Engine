import {
  IAIProvider,
  AIProviderType,
  AIProviderConfig,
  AIMessage,
  SceneSymbolicState,
  AIResponse,
  AIToolCall,
  ConnectionTestResult
} from '../types';

interface OutOfScopeMatch {
  topic: string;
  recommendedLab: string;
  labUrl: string;
  reason: string;
  isIndirect: boolean;
}

function checkOutOfScope(query: string): OutOfScopeMatch | null {
  const lower = query.toLowerCase().trim();

  // 1. Function Graphing & Curve Plotting (e.g. "draw graph", "draw a graph", "plot y = x^2", "plot function", "parabola", "sine wave")
  if (
    /\b(graph|plot|parabola|hyperbola|sine|cosine|curve|polynomial|quadratic|cubic|logarithm|exponential|f\(x\)|y\s*=)\b/i.test(lower) &&
    !/\b(vector|triangle|vertex|vertices|rotation|rotate)\b/i.test(lower)
  ) {
    return {
      topic: 'Function Graphing & Curve Plotting',
      recommendedLab: 'Math Lab (Functions & Complex Plane)',
      labUrl: '/examples/math_lab.html',
      reason: 'plotting continuous function curves (such as $y = x^2$, parabolas, or trigonometric waves)',
      isIndirect: true
    };
  }

  // 2. Calculus & Symbolic Differentiation / Integration
  if (/\b(calculus|derivative|differentiate|integral|integrate|antiderivative|limit|taylor)\b/i.test(lower)) {
    return {
      topic: 'Calculus & Symbolic Mathematics',
      recommendedLab: 'Math Lab',
      labUrl: '/examples/math_lab.html',
      reason: 'symbolic differentiation, integrals, and calculus solving',
      isIndirect: true
    };
  }

  // 3. 3D Visualizations & Solid Geometry (spheres, cubes, 3D meshes)
  if (/\b(3d|three-dimensional|sphere|cube|cylinder|torus|mesh|surface\s*plot|z-axis)\b/i.test(lower)) {
    return {
      topic: '3D Geometry & Surface Rendering',
      recommendedLab: '3D Scene Viewer',
      labUrl: '/examples/scene_viewer.html',
      reason: 'rendering 3D surfaces, solids, and spatial meshes',
      isIndirect: true
    };
  }

  // 4. Physics & Dynamic Simulations (gravity, pendulum, collision, optics)
  if (/\b(physics|gravity|pendulum|projectile|collision|velocity|friction|spring|optics|lens)\b/i.test(lower)) {
    return {
      topic: 'Physics & Dynamical Simulations',
      recommendedLab: 'Interactive Scene Viewer',
      labUrl: '/examples/scene_viewer.html',
      reason: 'simulating physical dynamics, gravity, or projectile motion',
      isIndirect: true
    };
  }

  // 5. Machine Learning & Regression (train, neural net, regression, loss)
  if (/\b(machine\s*learning|neural\s*network|regression|loss\s*function|gradient\s*descent|dataset|train\s*model)\b/i.test(lower)) {
    return {
      topic: 'Machine Learning & Regression',
      recommendedLab: 'ML & Regression Lab',
      labUrl: '/examples/ml_lab.html',
      reason: 'training models and fitting polynomial regression lines',
      isIndirect: true
    };
  }

  // 6. Completely off-topic non-mathematical requests
  if (/\b(recipe|weather|story|poem|joke|essay|cook|restaurant|politics|news|stock\s*market)\b/i.test(lower)) {
    return {
      topic: 'General / Non-Mathematical Inquiries',
      recommendedLab: 'LearnIt Examples Hub',
      labUrl: '/examples/index.html',
      reason: 'answering general non-mathematical questions',
      isIndirect: false
    };
  }

  return null;
}

/**
 * Built-in zero-network deterministic pedagogical reasoning engine.
 * Operates offline with zero API key, zero token cost, and sub-millisecond response.
 */
export class OfflinePedagogicalProvider implements IAIProvider {
  public readonly id: AIProviderType = 'offline';
  public readonly displayName = '🛡️ Built-in Offline Planner';
  public readonly description = 'Deterministic mathematical rule-based planner (Zero network, zero tokens, instant execution)';

  public async generate(
    prompt: string,
    _history: AIMessage[],
    state: SceneSymbolicState | null,
    _config: AIProviderConfig
  ): Promise<AIResponse> {
    const startTime = performance.now();
    const lower = prompt.toLowerCase().trim();
    const coordMatch = prompt.match(/\(?\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)?/);
    const toolCalls: AIToolCall[] = [];
    let text = '';

    const triangle = state?.shapes?.triangle ?? { A: [1, 1], B: [4, 1], C: [2, 4] };
    const center = state?.rotationCenter ?? [0, 0];

    const rot = (pt: [number, number], deg: number): [number, number] => {
      const rad = (deg * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const dx = pt[0] - center[0];
      const dy = pt[1] - center[1];
      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;
      return [Math.round((center[0] + rx) * 100) / 100, Math.round((center[1] + ry) * 100) / 100];
    };

    // 0. Check for Out-of-Scope / Unacceptable requests for this lab
    const outOfScope = checkOutOfScope(prompt);
    if (outOfScope) {
      // Orient user to active controls without locking input
      toolCalls.push({
        name: 'highlight_control',
        args: {
          controlId: 'slider-angle',
          durationMs: 2200,
          message: 'Active lab controls 2D vector rotation'
        }
      });

      if (outOfScope.isIndirect) {
        text = `> ⚠️ **Out of Scope Request: ${outOfScope.topic}**
>
> ${outOfScope.reason}.
>
> While this concept is related to mathematics and physics, you are drifting slightly out of focus from our active workspace. Our current lab is exclusively configured for **2D Vector Transformations & Triangle Rotations** on the dotted Cartesian lattice ($\\mathbb{R}^2$).

### 🧭 Where to explore this:
For ${outOfScope.topic.toLowerCase()}, check out our specialized lab in the LearnIt engine:
👉 **[Open ${outOfScope.recommendedLab}](${outOfScope.labUrl})**

---

### 🎯 Bringing Attention Back to Context:
Let's bring our concentration back to our active triangle $\\Delta ABC$:
- **"Rotate this triangle 90 degrees"** (watch coordinates transform via $\\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$)
- **"What is a vector?"**
- **"Where will point C(${triangle.C[0]}, ${triangle.C[1]}) rotate to at 180°?"**
- **Click any dot on the grid** to relocate vertex $C$ and test transformations!`;
      } else {
        text = `> ⚠️ **Out of Scope Request: ${outOfScope.topic}**
>
> ${outOfScope.reason}.
>
> You seem to be getting distracted or out of focus from our mathematics session. Let's redirect our concentration back to our active 2D Cartesian plane workspace.

---

### 🎯 Bringing Attention Back to Context:
What would you like to explore on triangle $\\Delta ABC$?
- **"Rotate this triangle 90 degrees"**
- **"What is a vector?"**
- **"Where is (2.5, 1)?"**
- **Click any dot on the grid** to relocate vertex $C$ and test transformations!`;
      }

      return {
        text,
        toolCalls,
        providerId: this.id,
        latencyMs: Math.round(performance.now() - startTime)
      };
    }

    if (lower.includes('vector') || lower.includes('arrow') || lower.includes('position vector') || lower.includes('magnitude')) {
      const targetX = coordMatch ? parseFloat(coordMatch[1]) : triangle.C[0];
      const targetY = coordMatch ? parseFloat(coordMatch[2]) : triangle.C[1];
      const dx = targetX;
      const dy = targetY;
      const mag = Math.round(Math.hypot(dx, dy) * 100) / 100;
      let angDeg = Math.round(Math.atan2(dy, dx) * (180 / Math.PI));
      if (angDeg < 0) angDeg += 360;

      toolCalls.push({ name: 'lock_user_input', args: { reason: 'Demonstrating 2D Vector & Components' } });
      toolCalls.push({ name: 'clear_highlights', args: {} });
      toolCalls.push({
        name: 'draw_vector',
        args: {
          startX: 0,
          startY: 0,
          endX: targetX,
          endY: targetY,
          label: `\\vec{v} = \\begin{pmatrix} ${targetX} \\\\ ${targetY} \\end{pmatrix}`,
          showComponents: true,
          durationMs: 7000
        }
      });
      toolCalls.push({
        name: 'highlight_point',
        args: { x: targetX, y: targetY, label: `Point (${targetX}, ${targetY})`, durationMs: 6000 }
      });
      toolCalls.push({ name: 'unlock_user_input', args: {} });

      text = `A **vector** $\\vec{v}$ is a mathematical quantity characterized by both a **magnitude** (length or size) and a **direction** (orientation in space).

### 🏹 Visual Demonstration on the Grid:
I have drawn the position vector $\\vec{v}$ starting at the origin $(0, 0)$ and pointing to **$(${targetX}, ${targetY})$**:
$$\\vec{v} = \\begin{pmatrix} ${targetX} \\\\ ${targetY} \\end{pmatrix} = ${targetX}\\hat{i} + ${targetY}\\hat{j}$$

### 🔍 Key Properties:
1. **Magnitude (Length $\\|\\vec{v}\\|$):** Using the Pythagorean theorem:
   $$\\|\\vec{v}\\| = \\sqrt{x^2 + y^2} = \\sqrt{${targetX}^2 + ${targetY}^2} = \\sqrt{${Math.round((targetX * targetX + targetY * targetY) * 100) / 100}} \\approx ${mag}$$
2. **Direction (Angle $\\theta$):** Measured counter-clockwise from the $+x$ axis:
   $$\\theta = \\arctan\\left(\\frac{y}{x}\\right) = \\arctan\\left(\\frac{${targetY}}{${targetX}}\\right) \\approx ${angDeg}^\\circ$$
3. **Components (Dashed Projection Lines):**
   - **Horizontal Run ($\\Delta x = ${targetX}$):** Component along the $x$-axis.
   - **Vertical Rise ($\\Delta y = ${targetY}$):** Component along the $y$-axis.

> 💡 **Connection to our Lab:**
> Every vertex of our active triangle $\\Delta ABC$ ($A(${triangle.A[0]}, ${triangle.A[1]}), B(${triangle.B[0]}, ${triangle.B[1]}), C(${triangle.C[0]}, ${triangle.C[1]})$) is a **position vector**! When you rotate the triangle with the slider, the rotation matrix transforms each vector to its new rotated position.`;
    } else if (coordMatch && (lower.includes('where') || lower.includes('locate') || lower.includes('find') || lower.includes('show') || lower.includes('point') || lower.includes('is') || lower.includes('at') || lower.includes('rotate') || lower.includes('turn'))) {
      const qX = parseFloat(coordMatch[1]);
      const qY = parseFloat(coordMatch[2]);
      const isXDecimal = !Number.isInteger(qX);
      const isYDecimal = !Number.isInteger(qY);

      // Sub-case A: User asked to rotate this specific coordinate
      if (lower.includes('rotate') || lower.includes('turn')) {
        let ang = 90;
        const angMatch = lower.match(/(\d+)\s*(?:deg|degree|°)?/);
        if (angMatch && ['90', '180', '270', '45', '60', '30'].includes(angMatch[1])) {
          ang = parseInt(angMatch[1], 10);
        }
        const pPrime = rot([qX, qY], ang);

        toolCalls.push({ name: 'lock_user_input', args: { reason: `Rotating (${qX}, ${qY}) by ${ang}°` } });
        toolCalls.push({ name: 'highlight_point', args: { x: qX, y: qY, label: `Start (${qX}, ${qY})`, durationMs: 4000 } });
        toolCalls.push({ name: 'draw_ghost_preview', args: { vertices: [[0, 0], [qX, qY], pPrime], label: `${ang}° Rotation Arc` } });
        toolCalls.push({ name: 'highlight_point', args: { x: pPrime[0], y: pPrime[1], label: `Target (${pPrime[0]}, ${pPrime[1]})`, durationMs: 4500 } });
        toolCalls.push({ name: 'highlight_control', args: { controlId: 'slider-angle', durationMs: 2500 } });
        toolCalls.push({ name: 'set_control_value', args: { controlId: 'slider-angle', targetValue: ang, durationMs: 1500 } });
        toolCalls.push({ name: 'unlock_user_input', args: {} });

        text = `Rotating point $(${qX}, ${qY})$ by $${ang}^\\circ$ counter-clockwise around the origin $(0, 0)$:
$$\\begin{pmatrix} x' \\\\ y' \\end{pmatrix} = \\begin{pmatrix} \\cos(${ang}^\\circ) & -\\sin(${ang}^\\circ) \\\\ \\sin(${ang}^\\circ) & \\cos(${ang}^\\circ) \\end{pmatrix} \\begin{pmatrix} ${qX} \\\\ ${qY} \\end{pmatrix} = \\begin{pmatrix} ${pPrime[0]} \\\\ ${pPrime[1]} \\end{pmatrix}$$

Point $(${qX}, ${qY})$ rotates to **$(${pPrime[0]}, ${pPrime[1]})$**! I have highlighted both points and animated the rotation on the canvas.`;
      } else {
        // Sub-case B: User asked to locate this point on the Cartesian plane (e.g. "where is (2.5, 1)")
        toolCalls.push({ name: 'lock_user_input', args: { reason: `Locating coordinate (${qX}, ${qY})` } });

        // If decimal / non-integer, highlight surrounding integer grid dots and render bounding guide box
        if (isXDecimal || isYDecimal) {
          const x1 = Math.floor(qX);
          const x2 = Math.ceil(qX);
          const y1 = Math.floor(qY);
          const y2 = Math.ceil(qY);

          // Highlight surrounding integer lattice dots
          toolCalls.push({ name: 'highlight_point', args: { x: x1, y: y1, label: `Grid (${x1}, ${y1})`, durationMs: 4500 } });
          toolCalls.push({ name: 'highlight_point', args: { x: x2, y: y1, label: `Grid (${x2}, ${y1})`, durationMs: 4500 } });
          if (y1 !== y2) {
            toolCalls.push({ name: 'highlight_point', args: { x: x1, y: y2, label: `Grid (${x1}, ${y2})`, durationMs: 4500 } });
            toolCalls.push({ name: 'highlight_point', args: { x: x2, y: y2, label: `Grid (${x2}, ${y2})`, durationMs: 4500 } });
          }

          // Draw dotted bounding guide box
          const boxCorners = (y1 === y2)
            ? [[x1, y1 - 0.4], [x2, y1 - 0.4], [x2, y1 + 0.4], [x1, y1 + 0.4]]
            : [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
          toolCalls.push({
            name: 'draw_ghost_preview',
            args: { vertices: boxCorners, label: `Lattice Cell [${x1}..${x2}]` }
          });
        }

        // Highlight the target position with spotlight beacon
        toolCalls.push({
          name: 'highlight_point',
          args: { x: qX, y: qY, label: `Target (${qX}, ${qY})`, durationMs: 5000 }
        });
        toolCalls.push({ name: 'unlock_user_input', args: {} });

        let quad = 'Quadrant I';
        if (qX < 0 && qY >= 0) quad = 'Quadrant II';
        else if (qX < 0 && qY < 0) quad = 'Quadrant III';
        else if (qX >= 0 && qY < 0) quad = 'Quadrant IV';

        let positionBreakdown = '';
        if (isXDecimal) {
          const xFloor = Math.floor(qX);
          const xCeil = Math.ceil(qX);
          const dist1 = Math.round((qX - xFloor) * 100) / 100;
          const dist2 = Math.round((xCeil - qX) * 100) / 100;
          positionBreakdown += `\n* **Horizontal ($x = ${qX}$):** Sits between integer dots $x = ${xFloor}$ and $x = ${xCeil}$ (exactly $+${dist1}$ from ${xFloor} and $-${dist2}$ from ${xCeil}).`;
        } else {
          positionBreakdown += `\n* **Horizontal ($x = ${qX}$):** Lies directly on integer line $x = ${qX}$.`;
        }

        if (isYDecimal) {
          const yFloor = Math.floor(qY);
          const yCeil = Math.ceil(qY);
          const dist1 = Math.round((qY - yFloor) * 100) / 100;
          const dist2 = Math.round((yCeil - qY) * 100) / 100;
          positionBreakdown += `\n* **Vertical ($y = ${qY}$):** Sits between integer dots $y = ${yFloor}$ and $y = ${yCeil}$ (exactly $+${dist1}$ from ${yFloor} and $-${dist2}$ from ${yCeil}).`;
        } else {
          positionBreakdown += `\n* **Vertical ($y = ${qY}$):** Lies directly on horizontal line $y = ${qY}$.`;
        }

        text = `The coordinate **$(${qX}, ${qY})$** is located in **${quad}**:
${positionBreakdown}

### 🎯 Lattice Dot Visual Guidance:
Since the visual scene displays an integer dot lattice, I have:
1. Highlighted the surrounding integer grid dots **$(${Math.floor(qX)}, ${Math.floor(qY)})$** and **$(${Math.ceil(qX)}, ${Math.floor(qY)})$**.
2. Drawn a bounding guide box around the grid cell.
3. Placed a bright pulsing beacon directly at the sub-grid coordinate **$(${qX}, ${qY})$**!`;
      }
    } else if (lower.includes('90') || lower.includes('perpendicular') || lower.includes('right angle')) {
      const targetAngle = 90;
      const cPrime = rot(triangle.C, 90);
      const aPrime = rot(triangle.A, 90);
      const bPrime = rot(triangle.B, 90);

      toolCalls.push({ name: 'lock_user_input', args: { reason: 'Demonstrating 90° Counter-Clockwise Rotation' } });

      // If user requested to keep/highlight old points, highlight original C first
      if (lower.includes('old') || lower.includes('original') || lower.includes('keep') || lower.includes('hight')) {
        toolCalls.push({ name: 'highlight_point', args: { x: triangle.C[0], y: triangle.C[1], label: `Old C(${triangle.C[0]}, ${triangle.C[1]})`, durationMs: 4500 } });
      }

      toolCalls.push({ name: 'highlight_point', args: { x: cPrime[0], y: cPrime[1], label: `C'(${cPrime[0]}, ${cPrime[1]})`, durationMs: 4500 } });
      toolCalls.push({ name: 'draw_ghost_preview', args: { vertices: [aPrime, bPrime, cPrime], label: '90° Target & Trajectory' } });
      toolCalls.push({ name: 'highlight_control', args: { controlId: 'slider-angle', durationMs: 2500 } });
      toolCalls.push({ name: 'set_control_value', args: { controlId: 'slider-angle', targetValue: targetAngle, durationMs: 1500 } });
      toolCalls.push({ name: 'unlock_user_input', args: {} });

      text = `When rotating $90^\\circ$ counter-clockwise around $(0,0)$, every coordinate $(x, y)$ transforms according to:
$$\\begin{pmatrix} x' \\\\ y' \\end{pmatrix} = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} -y \\\\ x \\end{pmatrix}$$

### Coordinate Mapping:
- **Original Vertex $C$:** $(${triangle.C[0]}, ${triangle.C[1]}) \\to C'(${cPrime[0]}, ${cPrime[1]})$
- **Original Vertex $A$:** $(${triangle.A[0]}, ${triangle.A[1]}) \\to A'(${aPrime[0]}, ${aPrime[1]})$
- **Original Vertex $B$:** $(${triangle.B[0]}, ${triangle.B[1]}) \\to B'(${bPrime[0]}, ${bPrime[1]})$

I have kept the old points highlighted, drawn the circular rotation trajectory arcs, and animated the slider to $90^\\circ$!`;
    } else if (lower.includes('180') || lower.includes('half turn') || lower.includes('opposite')) {
      const targetAngle = 180;
      const cPrime = rot(triangle.C, 180);
      const aPrime = rot(triangle.A, 180);
      const bPrime = rot(triangle.B, 180);

      toolCalls.push({ name: 'lock_user_input', args: { reason: 'Demonstrating 180° Half-Turn Rotation' } });
      toolCalls.push({ name: 'highlight_point', args: { x: cPrime[0], y: cPrime[1], label: `C'(${cPrime[0]}, ${cPrime[1]})`, durationMs: 4000 } });
      toolCalls.push({ name: 'draw_ghost_preview', args: { vertices: [aPrime, bPrime, cPrime], label: '180° Target' } });
      toolCalls.push({ name: 'highlight_control', args: { controlId: 'slider-angle', durationMs: 2500 } });
      toolCalls.push({ name: 'set_control_value', args: { controlId: 'slider-angle', targetValue: targetAngle, durationMs: 1600 } });
      toolCalls.push({ name: 'unlock_user_input', args: {} });

      text = `A $180^\\circ$ rotation negates both coordinates:
$$(x, y) \\mapsto (-x, -y)$$
Point $C(${triangle.C[0]}, ${triangle.C[1]})$ ends up at $C'(${cPrime[0]}, ${cPrime[1]})$. Notice the shape is completely inverted through the origin!`;
    } else if (lower.includes('270') || lower.includes('-90') || lower.includes('three-quarter')) {
      const targetAngle = 270;
      const cPrime = rot(triangle.C, 270);
      const aPrime = rot(triangle.A, 270);
      const bPrime = rot(triangle.B, 270);

      toolCalls.push({ name: 'lock_user_input', args: { reason: 'Demonstrating 270° Rotation' } });
      toolCalls.push({ name: 'highlight_point', args: { x: cPrime[0], y: cPrime[1], label: `C'(${cPrime[0]}, ${cPrime[1]})`, durationMs: 4000 } });
      toolCalls.push({ name: 'draw_ghost_preview', args: { vertices: [aPrime, bPrime, cPrime], label: '270° Target' } });
      toolCalls.push({ name: 'highlight_control', args: { controlId: 'slider-angle', durationMs: 2500 } });
      toolCalls.push({ name: 'set_control_value', args: { controlId: 'slider-angle', targetValue: targetAngle, durationMs: 1600 } });
      toolCalls.push({ name: 'unlock_user_input', args: {} });

      text = `Rotating $270^\\circ$ counter-clockwise (or $90^\\circ$ clockwise) maps coordinates according to:
$$\\begin{pmatrix} x' \\\\ y' \\end{pmatrix} = \\begin{pmatrix} 0 & 1 \\\\ -1 & 0 \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} y \\\\ -x \\end{pmatrix}$$
Point $C(${triangle.C[0]}, ${triangle.C[1]})$ rotates to $C'(${cPrime[0]}, ${cPrime[1]}). I have updated the slider to $270^\\circ$!`;
    } else if (lower.includes('where') || lower.includes('point') || lower.includes('destination')) {
      const currentAng = state?.currentAngleDeg ?? 0;
      const queryAng = currentAng === 0 ? 90 : (currentAng + 90) % 360;
      const cPrime = rot(triangle.C, queryAng);

      toolCalls.push({ name: 'lock_user_input', args: { reason: `Locating destination of C(${triangle.C[0]}, ${triangle.C[1]})` } });
      toolCalls.push({ name: 'highlight_point', args: { x: triangle.C[0], y: triangle.C[1], label: `Start C(${triangle.C[0]}, ${triangle.C[1]})`, durationMs: 2000 } });
      toolCalls.push({ name: 'highlight_point', args: { x: cPrime[0], y: cPrime[1], label: `Target C'(${cPrime[0]}, ${cPrime[1]})`, durationMs: 4000 } });
      toolCalls.push({ name: 'highlight_control', args: { controlId: 'slider-angle', durationMs: 2000 } });
      toolCalls.push({ name: 'unlock_user_input', args: {} });

      text = `If we rotate point $C(${triangle.C[0]}, ${triangle.C[1]})$ by $${queryAng}^\\circ$ around the origin, it lands precisely at:
$$C' = (${cPrime[0]}, ${cPrime[1]})$$
I have highlighted the destination coordinate with a pulsing beacon on the grid!`;
    } else if (lower.includes('slider') || lower.includes('control') || lower.includes('how')) {
      toolCalls.push({ name: 'lock_user_input', args: { reason: 'Demonstrating UI Controls' } });
      toolCalls.push({ name: 'highlight_control', args: { controlId: 'slider-angle', durationMs: 3000 } });
      toolCalls.push({ name: 'unlock_user_input', args: {} });

      text = `You can control the rotation using the **Rotation Angle Slider** on the right! I have highlighted it with a pulsing neon ring. You can also click on any dot on the grid to place or select new vertices.`;
    } else if (lower.includes('reset') || lower.includes('0') || lower.includes('start')) {
      toolCalls.push({ name: 'lock_user_input', args: { reason: 'Resetting Scene' } });
      toolCalls.push({ name: 'clear_highlights', args: {} });
      toolCalls.push({ name: 'set_control_value', args: { controlId: 'slider-angle', targetValue: 0, durationMs: 1000 } });
      toolCalls.push({ name: 'unlock_user_input', args: {} });

      text = `I have reset the angle slider to $0^\\circ$ and cleared all active highlights. The triangle is back in its original position.`;
    } else {
      toolCalls.push({ name: 'lock_user_input', args: { reason: 'Pedagogical Assistant Overview' } });
      toolCalls.push({ name: 'highlight_control', args: { controlId: 'slider-angle', durationMs: 2500 } });
      toolCalls.push({ name: 'highlight_point', args: { x: triangle.C[0], y: triangle.C[1], label: `Vertex C`, durationMs: 3000 } });
      toolCalls.push({ name: 'unlock_user_input', args: {} });

      text = `I am your **AI Math Co-Pilot**! I have full control over this visual scene:
- Ask me to **"rotate by 90 degrees"** or **"rotate by 180 degrees"**.
- Ask me **"where will point (2, 4) rotate to?"**.
- Ask me to **"highlight the slider"** or **"reset"**.
- Or open **⚙️ AI Settings** to connect Gemini, a reverse proxy, or local Ollama!`;
    }

    return {
      text,
      toolCalls,
      providerId: this.id,
      latencyMs: Math.round(performance.now() - startTime)
    };
  }

  public async testConnection(): Promise<ConnectionTestResult> {
    return {
      success: true,
      latencyMs: 1,
      message: 'Offline pedagogical planner ready (No network required).'
    };
  }
}
