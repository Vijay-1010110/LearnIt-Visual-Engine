import { VisualScene } from '../controller/VisualScene';
import { Entity } from '../core/Entity';
import { Circle } from '../primitives/Circle';
import { CoordinatePlane } from '../primitives/CoordinatePlane';
import { Arrow } from '../primitives/Arrow';
import { Line } from '../primitives/Line';
import type {
  AIProviderType,
  AIProviderConfig,
  SceneSymbolicState,
  AIToolCall,
  AIResponse,
  ConnectionTestResult
} from './types';
import { SCENE_AI_TOOLS } from './tools';
import { AIProviderManager } from './AIProviderManager';

export type {
  AIProviderType,
  AIProviderConfig,
  SceneSymbolicState,
  AIToolCall,
  AIResponse,
  ConnectionTestResult
};
export { SCENE_AI_TOOLS };

export interface SceneAIControllerOptions {
  scene: VisualScene;
  coordinatePlane: CoordinatePlane;
  apiKey?: string;
  modelName?: string;
  providerManager?: AIProviderManager;
  onLockStateChange?: (locked: boolean, reason?: string) => void;
  onHighlightControl?: (controlId: string, durationMs: number) => void;
  onSetControlValue?: (controlId: string, value: number, durationMs: number) => Promise<void>;
  getState?: () => SceneSymbolicState;
  onRotateShape?: (angleDeg: number, center: [number, number], durationMs: number) => Promise<void>;
  onDrawGhostPreview?: (vertices: [number, number][], label?: string) => void;
  onClearGhost?: () => void;
  onDrawVector?: (
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    label?: string,
    color?: string,
    showComponents?: boolean,
    durationMs?: number
  ) => void;
}

/**
 * Controller orchestrating AI model interaction with the Visual Scene and UI controls.
 * Uses Zero-Vision Symbolic State IR and Multi-Provider abstraction (Gemini, HanaokaYuzu proxy, Ollama, Offline).
 */
export class SceneAIController {
  public scene: VisualScene;
  public coordinatePlane: CoordinatePlane;
  public apiKey: string;
  public modelName: string;
  public providerManager: AIProviderManager;

  public isUserInputLocked = false;
  public lockReason = '';

  private highlightLayer: Entity;
  private activeBeaconTimers: number[] = [];
  private activeLatexIds: Set<string | number> = new Set();
  private options: SceneAIControllerOptions;

  constructor(options: SceneAIControllerOptions) {
    this.options = options;
    this.scene = options.scene;
    this.coordinatePlane = options.coordinatePlane;
    this.apiKey = options.apiKey ?? (typeof localStorage !== 'undefined' ? localStorage.getItem('learnit_gemini_api_key') || '' : '');
    this.modelName = options.modelName ?? 'gemini-1.5-flash';

    this.providerManager = options.providerManager ?? new AIProviderManager({
      apiKey: this.apiKey,
      modelName: this.modelName,
      providerId: 'gemini-proxy'
    });

    this.highlightLayer = new Entity('AIHighlightLayer');
    this.scene.scene.root.addChild(this.highlightLayer);
  }

  public getProviderManager(): AIProviderManager {
    return this.providerManager;
  }

  public setProvider(id: AIProviderType): void {
    this.providerManager.setProvider(id);
  }

  public setApiKey(key: string): void {
    this.apiKey = key.trim();
    this.providerManager.updateConfig({
      apiKey: this.apiKey,
      providerId: this.apiKey ? 'gemini-official' : 'offline'
    });
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('learnit_gemini_api_key', this.apiKey);
    }
  }

  public async testConnection(): Promise<ConnectionTestResult> {
    return this.providerManager.testConnection();
  }

  /**
   * Locks user input across the canvas and UI controls while the AI demonstrates.
   */
  public lockUserInput(reason = 'AI is demonstrating... User input paused'): void {
    this.isUserInputLocked = true;
    this.lockReason = reason;
    if (this.options.onLockStateChange) {
      this.options.onLockStateChange(true, reason);
    }
  }

  /**
   * Restores user input once the AI completes its demonstration.
   */
  public unlockUserInput(): void {
    this.isUserInputLocked = false;
    this.lockReason = '';
    if (this.options.onLockStateChange) {
      this.options.onLockStateChange(false);
    }
  }

  /**
   * Highlights a mathematical coordinate with a pulsing neon beacon and label tag.
   */
  public highlightPoint(x: number, y: number, label?: string, durationMs = 3500): void {
    const [sx, sy] = this.coordinatePlane.coordsToPoint(x, y);

    const beaconEnt = new Entity(`Beacon_${x}_${y}_${Date.now()}`);
    beaconEnt.transform.setPosition(sx, sy);

    // Inner glowing dot
    beaconEnt.addPrimitive(
      new Circle({
        radius: 6,
        fill: '#38bdf8',
        stroke: '#ffffff',
        strokeWidth: 2
      })
    );

    // Outer pulsing ring
    beaconEnt.addPrimitive(
      new Circle({
        radius: 18,
        fill: 'rgba(56, 189, 248, 0.25)',
        stroke: '#38bdf8',
        strokeWidth: 2
      })
    );

    this.highlightLayer.addChild(beaconEnt);

    // If label provided, render KaTeX badge via overlay
    let latexFluent: any = null;
    if (label) {
      latexFluent = this.scene.latex(label, {
        fontSize: 13,
        color: '#38bdf8',
        background: 'rgba(15, 23, 42, 0.95)',
        border: '1px solid #38bdf8',
        padding: 5,
        borderRadius: 6
      }).at(sx, sy - 28);
      if (latexFluent?.entity?.id) {
        this.activeLatexIds.add(latexFluent.entity.id);
      }
    }

    const timer = window.setTimeout(() => {
      const idx = this.highlightLayer.children.indexOf(beaconEnt);
      if (idx !== -1) {
        this.highlightLayer.children.splice(idx, 1);
      }
      if (latexFluent?.entity?.id) {
        this.scene.removeLatex(latexFluent.entity.id);
        this.activeLatexIds.delete(latexFluent.entity.id);
      }
    }, durationMs);

    this.activeBeaconTimers.push(timer);
  }

  /**
   * Locates any coordinate (x, y) on the grid.
   * If non-integer (decimal), highlights surrounding integer lattice dots and renders bounding guide box.
   */
  public locateCoordinate(x: number, y: number, label?: string, durationMs = 4500): void {
    const isXDecimal = !Number.isInteger(x);
    const isYDecimal = !Number.isInteger(y);

    if (isXDecimal || isYDecimal) {
      const x1 = Math.floor(x);
      const x2 = Math.ceil(x);
      const y1 = Math.floor(y);
      const y2 = Math.ceil(y);

      // Highlight surrounding integer lattice dots
      const corners: [number, number][] = [
        [x1, y1],
        [x2, y1],
        [x1, y2],
        [x2, y2]
      ];

      const uniqueCorners = corners.filter((pt, index, self) =>
        index === self.findIndex((t) => t[0] === pt[0] && t[1] === pt[1])
      );

      uniqueCorners.forEach(([cx, cy]) => {
        this.highlightPoint(cx, cy, `(${cx}, ${cy})`, durationMs);
      });

      // Draw bounding guide box
      if (this.options.onDrawGhostPreview) {
        const boxCorners: [number, number][] = (y1 === y2)
          ? [[x1, y1 - 0.4], [x2, y1 - 0.4], [x2, y1 + 0.4], [x1, y1 + 0.4]]
          : [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
        this.options.onDrawGhostPreview(boxCorners, `Lattice Cell [${x1}..${x2}]`);
      }
    }

    // Highlight target coordinate
    const targetLabel = label || `(${x}, ${y})`;
    this.highlightPoint(x, y, targetLabel, durationMs);
  }

  /**
   * Highlights a UI control on the screen with a pulsing neon border.
   */
  public highlightControl(controlId: string, durationMs = 2500): void {
    if (this.options.onHighlightControl) {
      this.options.onHighlightControl(controlId, durationMs);
      return;
    }

    const el = document.getElementById(controlId);
    if (!el) return;

    el.classList.add('ai-spotlight-highlight');
    window.setTimeout(() => {
      el.classList.remove('ai-spotlight-highlight');
    }, durationMs);
  }

  /**
   * Programmatically moves a UI slider with smooth tweening.
   */
  public async setControlValue(controlId: string, targetValue: number, durationMs = 1200): Promise<void> {
    if (this.options.onSetControlValue) {
      await this.options.onSetControlValue(controlId, targetValue, durationMs);
      return;
    }

    const el = document.getElementById(controlId) as HTMLInputElement | null;
    if (!el) return;

    const startVal = parseFloat(el.value) || 0;
    const startTime = performance.now();

    return new Promise((resolve) => {
      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        // Cubic ease-out
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = startVal + (targetValue - startVal) * eased;
        el.value = current.toFixed(2);
        el.dispatchEvent(new Event('input', { bubbles: true }));

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          resolve();
        }
      };
      requestAnimationFrame(step);
    });
  }

  /**
   * Draws a 2D vector arrow from (startX, startY) to (endX, endY) with arrowhead,
   * component projection legs (dx, dy), and a floating KaTeX magnitude/angle badge.
   */
  public drawVector(
    endX: number,
    endY: number,
    startX = 0,
    startY = 0,
    label?: string,
    color = '#38bdf8',
    showComponents = true,
    durationMs = 6000
  ): void {
    if (this.options.onDrawVector) {
      this.options.onDrawVector(startX, startY, endX, endY, label, color, showComponents, durationMs);
    }

    const [sx1, sy1] = this.coordinatePlane.coordsToPoint(startX, startY);
    const [sx2, sy2] = this.coordinatePlane.coordsToPoint(endX, endY);

    const vectorGroup = new Entity(`Vector_${Date.now()}`);

    // Main vector arrow
    const arrow = new Arrow({
      start: [sx1, sy1],
      end: [sx2, sy2],
      color,
      width: 3.5,
      headLength: 16
    });
    vectorGroup.addPrimitive(arrow);

    // Initial point beacon (tail at origin/start)
    const tailDot = new Circle({
      radius: 4.5,
      fill: color,
      stroke: '#ffffff',
      strokeWidth: 1.5
    });
    const tailEnt = new Entity('Tail');
    tailEnt.transform.setPosition(sx1, sy1);
    tailEnt.addPrimitive(tailDot);
    vectorGroup.addChild(tailEnt);

    // Terminal point beacon (tip)
    const tipRing = new Circle({
      radius: 7,
      fill: 'rgba(56, 189, 248, 0.4)',
      stroke: color,
      strokeWidth: 2
    });
    const tipEnt = new Entity('Tip');
    tipEnt.transform.setPosition(sx2, sy2);
    tipEnt.addPrimitive(tipRing);
    vectorGroup.addChild(tipEnt);

    // Component legs (horizontal dx and vertical dy)
    if (showComponents && (startX !== endX || startY !== endY)) {
      // Horizontal component along x
      vectorGroup.addPrimitive(
        new Line({
          start: [sx1, sy1],
          end: [sx2, sy1],
          color: 'rgba(56, 189, 248, 0.65)',
          width: 2,
          dash: [4, 4]
        })
      );
      // Vertical component along y
      vectorGroup.addPrimitive(
        new Line({
          start: [sx2, sy1],
          end: [sx2, sy2],
          color: 'rgba(16, 185, 129, 0.65)',
          width: 2,
          dash: [4, 4]
        })
      );
    }

    this.highlightLayer.addChild(vectorGroup);

    // Vector badge
    const dx = Math.round((endX - startX) * 100) / 100;
    const dy = Math.round((endY - startY) * 100) / 100;
    const mag = Math.round(Math.hypot(dx, dy) * 100) / 100;
    let angDeg = Math.round(Math.atan2(dy, dx) * (180 / Math.PI));
    if (angDeg < 0) angDeg += 360;

    const badgeText = label ?? `\\vec{v} = \\begin{pmatrix} ${dx} \\\\ ${dy} \\end{pmatrix},\\; |\\vec{v}| \\approx ${mag},\\; \\theta = ${angDeg}^\\circ`;
    const midX = (sx1 + sx2) / 2;
    const midY = (sy1 + sy2) / 2;

    const latexFluent = this.scene.latex(badgeText, {
      fontSize: 13,
      color,
      background: 'rgba(15, 23, 42, 0.95)',
      border: `1px solid ${color}`,
      padding: 6,
      borderRadius: 6
    }).at(midX, midY - 32);

    if (latexFluent?.entity?.id) {
      this.activeLatexIds.add(latexFluent.entity.id);
    }

    const timer = window.setTimeout(() => {
      const idx = this.highlightLayer.children.indexOf(vectorGroup);
      if (idx !== -1) {
        this.highlightLayer.children.splice(idx, 1);
      }
      if (latexFluent?.entity?.id) {
        this.scene.removeLatex(latexFluent.entity.id);
        this.activeLatexIds.delete(latexFluent.entity.id);
      }
    }, durationMs);

    this.activeBeaconTimers.push(timer);
  }

  /**
   * Clears all active beacons and highlights.
   */
  public clearHighlights(): void {
    this.highlightLayer.children.length = 0;
    this.highlightLayer.primitives.length = 0;
    for (const t of this.activeBeaconTimers) {
      clearTimeout(t);
    }
    this.activeBeaconTimers = [];
    for (const id of this.activeLatexIds) {
      this.scene.removeLatex(id);
    }
    this.activeLatexIds.clear();
    if (this.options.onClearGhost) {
      this.options.onClearGhost();
    }
  }

  /**
   * Executes a sequence of tool calls dispatched by the AI model.
   */
  public async executeToolCalls(calls: AIToolCall[]): Promise<void> {
    for (const call of calls) {
      switch (call.name) {
        case 'lock_user_input':
          this.lockUserInput(call.args.reason);
          break;
        case 'unlock_user_input':
          this.unlockUserInput();
          break;
        case 'highlight_point':
          this.highlightPoint(call.args.x, call.args.y, call.args.label, call.args.durationMs);
          break;
        case 'locate_coordinate':
          this.locateCoordinate(call.args.x, call.args.y, call.args.label, call.args.durationMs);
          break;
        case 'draw_vector':
          this.drawVector(
            Number(call.args.endX),
            Number(call.args.endY),
            Number(call.args.startX) || 0,
            Number(call.args.startY) || 0,
            call.args.label as string,
            (call.args.color as string) || '#38bdf8',
            call.args.showComponents !== false,
            Number(call.args.durationMs) || 6000
          );
          break;
        case 'highlight_control':
          this.highlightControl(call.args.controlId, call.args.durationMs);
          break;
        case 'set_control_value':
          await this.setControlValue(call.args.controlId, call.args.targetValue, call.args.durationMs);
          break;
        case 'rotate_shape':
          if (this.options.onRotateShape) {
            await this.options.onRotateShape(
              call.args.angleDeg,
              call.args.center ?? [0, 0],
              call.args.durationMs ?? 1500
            );
          }
          break;
        case 'draw_ghost_preview':
          if (this.options.onDrawGhostPreview) {
            this.options.onDrawGhostPreview(call.args.vertices, call.args.label);
          }
          break;
        case 'clear_highlights':
          this.clearHighlights();
          break;
      }
      // Small pause between sequential actions for pedagogical pacing
      await new Promise((r) => setTimeout(r, 120));
    }
  }

  /**
   * Sends user prompt to the AI model via the configured provider (Gemini, HanaokaYuzu proxy, Ollama, Offline).
   */
  public async processUserMessage(userPrompt: string): Promise<AIResponse> {
    const currentState = this.options.getState ? this.options.getState() : null;
    return this.providerManager.generate(userPrompt, currentState);
  }


  /**
   * Built-in intelligent symbolic planner that operates without needing an API key.
   * Handles angle rotations, point queries, slider highlights, and resets.
   */
  public fallbackPedagogicalPlanner(prompt: string, state: SceneSymbolicState | null): AIResponse {
    const lower = prompt.toLowerCase().trim();
    const toolCalls: AIToolCall[] = [];
    let text = '';

    const triangle = state?.shapes?.triangle ?? { A: [1, 1], B: [4, 1], C: [2, 4] };
    const center = state?.rotationCenter ?? [0, 0];

    // Helper to rotate point around center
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

    // Scenario 1: Rotate 90 degrees
    if (lower.includes('90') || lower.includes('perpendicular') || lower.includes('right angle')) {
      const targetAngle = 90;
      const cPrime = rot(triangle.C, 90);
      const aPrime = rot(triangle.A, 90);
      const bPrime = rot(triangle.B, 90);

      toolCalls.push({ name: 'lock_user_input', args: { reason: 'Demonstrating 90° Counter-Clockwise Rotation' } });
      toolCalls.push({ name: 'highlight_point', args: { x: cPrime[0], y: cPrime[1], label: `C'(${cPrime[0]}, ${cPrime[1]})`, durationMs: 4000 } });
      toolCalls.push({ name: 'draw_ghost_preview', args: { vertices: [aPrime, bPrime, cPrime], label: '90° Target' } });
      toolCalls.push({ name: 'highlight_control', args: { controlId: 'slider-angle', durationMs: 2500 } });
      toolCalls.push({ name: 'set_control_value', args: { controlId: 'slider-angle', targetValue: targetAngle, durationMs: 1500 } });
      toolCalls.push({ name: 'unlock_user_input', args: {} });

      text = `When rotating $90^\\circ$ counter-clockwise around $(0,0)$, every coordinate $(x, y)$ transforms according to:
$$\\begin{pmatrix} x' \\\\ y' \\end{pmatrix} = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} -y \\\\ x \\end{pmatrix}$$

Watch how point $C(${triangle.C[0]}, ${triangle.C[1]})$ rotates to $C'(${cPrime[0]}, ${cPrime[1]})$! I've highlighted the target point and animated the rotation slider for you.`;
    }
    // Scenario 2: Rotate 180 degrees
    else if (lower.includes('180') || lower.includes('half turn') || lower.includes('opposite')) {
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
    }
    // Scenario 3: Point destination query ("where will point C go", "where it gonna rotate")
    else if (lower.includes('where') || lower.includes('point') || lower.includes('destination')) {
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
    }
    // Scenario 4: Highlight control or slider query
    else if (lower.includes('slider') || lower.includes('control') || lower.includes('how')) {
      toolCalls.push({ name: 'lock_user_input', args: { reason: 'Demonstrating UI Controls' } });
      toolCalls.push({ name: 'highlight_control', args: { controlId: 'slider-angle', durationMs: 3000 } });
      toolCalls.push({ name: 'unlock_user_input', args: {} });

      text = `You can control the rotation using the **Rotation Angle Slider** on the right! I have highlighted it with a pulsing neon ring. You can also click on any dot on the grid to place or select new vertices.`;
    }
    // Scenario 5: Reset
    else if (lower.includes('reset') || lower.includes('0') || lower.includes('start')) {
      toolCalls.push({ name: 'lock_user_input', args: { reason: 'Resetting Scene' } });
      toolCalls.push({ name: 'clear_highlights', args: {} });
      toolCalls.push({ name: 'set_control_value', args: { controlId: 'slider-angle', targetValue: 0, durationMs: 1000 } });
      toolCalls.push({ name: 'unlock_user_input', args: {} });

      text = `I have reset the angle slider to $0^\\circ$ and cleared all active highlights. The triangle is back in its original position.`;
    }
    // General fallback explanation
    else {
      toolCalls.push({ name: 'lock_user_input', args: { reason: 'Pedagogical Assistant Overview' } });
      toolCalls.push({ name: 'highlight_control', args: { controlId: 'slider-angle', durationMs: 2500 } });
      toolCalls.push({ name: 'highlight_point', args: { x: triangle.C[0], y: triangle.C[1], label: `Vertex C`, durationMs: 3000 } });
      toolCalls.push({ name: 'unlock_user_input', args: {} });

      text = `I am your **AI Math Co-Pilot**! I have full control over this visual scene:
- Ask me to **"rotate by 90 degrees"** or **"rotate by 180 degrees"**.
- Ask me **"where will point (2, 4) rotate to?"**.
- Ask me to **"highlight the slider"** or **"reset"**.
- Or click the **🔑 API Key** button to connect your Gemini API key for open-ended questions!`;
    }

    return { text, toolCalls };
  }
}
