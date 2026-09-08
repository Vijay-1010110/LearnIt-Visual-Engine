import katex from 'katex';
import { CourseIR, CourseStepIR, CourseControlIR, CourseRunnerOptions } from './CourseIR';
import { SceneParser, ParsedSceneResult } from '../parser/SceneParser';
import { SceneIR } from '../parser/SceneIR';
import { Engine } from '../core/Engine';
import { Canvas2DRenderer } from '../renderers/Canvas2DRenderer';

/**
 * Interactive Course & Lesson Runner.
 * Mounts an educational lesson player into any DOM container with step-by-step
 * visual transitions, KaTeX mathematical typography, interactive parameter sliders,
 * and challenge checkpoints.
 */
export class CourseRunner {
  public readonly container: HTMLElement;
  public course: CourseIR;
  public currentStepIndex = 0;
  public options: CourseRunnerOptions;

  private engine: Engine | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private parsedScene: ParsedSceneResult | null = null;
  private currentSceneUrl: string | null = null;

  private controlValues: Record<string, any> = {};
  private checkpointSolved: Record<string, boolean> = {};

  // DOM references
  private rootEl: HTMLDivElement | null = null;
  private viewportEl: HTMLDivElement | null = null;
  private lessonPanelEl: HTMLDivElement | null = null;
  private titleEl: HTMLHeadingElement | null = null;
  private contentEl: HTMLDivElement | null = null;
  private controlsContainerEl: HTMLDivElement | null = null;
  private checkpointContainerEl: HTMLDivElement | null = null;
  private stepIndicatorEl: HTMLSpanElement | null = null;
  private btnPrev: HTMLButtonElement | null = null;
  private btnNext: HTMLButtonElement | null = null;
  private progressDotsContainer: HTMLDivElement | null = null;

  constructor(
    target: HTMLElement | string,
    courseOrSpec: CourseIR | string,
    options: CourseRunnerOptions = {}
  ) {
    const el = typeof target === 'string' ? (document.querySelector(target) as HTMLElement) : target;
    if (!el) {
      throw new Error(`[CourseRunner] Target container not found: ${target}`);
    }
    this.container = el;
    this.options = {
      layout: 'split',
      showNavigation: true,
      showControls: true,
      enableKeyboard: true,
      ...options
    };

    if (typeof courseOrSpec === 'string') {
      this.course = { id: 'loading', title: 'Loading course...', steps: [] };
      this.loadCourseFromUrl(courseOrSpec);
    } else {
      this.course = courseOrSpec;
      this.init();
    }
  }

  private async loadCourseFromUrl(url: string): Promise<void> {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
      this.course = await res.json();
      this.init();
    } catch (err) {
      console.error('[CourseRunner] Failed to fetch course JSON:', err);
      if (this.container) {
        this.container.innerHTML = `<div style="padding:20px; color:#ef4444;">Failed to load course: ${(err as Error).message}</div>`;
      }
    }
  }

  private init(): void {
    this.buildUI();
    this.bindKeyboard();
    this.goToStep(0);
  }

  private buildUI(): void {
    this.container.innerHTML = '';

    const theme = this.course.theme || {};
    const accent = theme.accentColor || '#38bdf8';
    const bg = theme.background || '#080c14';
    const surface = theme.surfaceColor || 'rgba(15, 23, 42, 0.95)';
    const text = theme.textColor || '#f1f5f9';
    const border = theme.borderColor || '#1e293b';

    const root = document.createElement('div');
    root.className = 'learnit-course-root';
    root.style.cssText = `
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      min-height: 480px;
      background: ${bg};
      color: ${text};
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      overflow: hidden;
      position: relative;
      box-sizing: border-box;
    `;
    this.rootEl = root;

    // Header bar
    const header = document.createElement('div');
    header.className = 'learnit-course-header';
    header.style.cssText = `
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 18px;
      background: ${surface};
      border-bottom: 1px solid ${border};
      z-index: 10;
    `;
    header.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px;">
        <span style="display:inline-flex; width:8px; height:8px; border-radius:50%; background:${accent};"></span>
        <h2 style="margin:0; font-size:0.95rem; font-weight:700; color:${accent};">${this.escapeHtml(this.course.title)}</h2>
        ${this.course.author ? `<span style="font-size:0.75rem; color:#64748b; font-weight:500;">by ${this.escapeHtml(this.course.author)}</span>` : ''}
      </div>
      <div class="learnit-progress-dots" style="display:flex; align-items:center; gap:6px;"></div>
    `;
    this.progressDotsContainer = header.querySelector('.learnit-progress-dots') as HTMLDivElement;
    if (this.options.showHeader !== false) {
      root.appendChild(header);
    }

    // Main Layout Area (Split or Stacked)
    const isStacked = this.options.layout === 'stacked';
    const mainBody = document.createElement('div');
    mainBody.className = 'learnit-course-body';
    mainBody.style.cssText = `
      flex: 1;
      display: flex;
      flex-direction: ${isStacked ? 'column' : 'row'};
      position: relative;
      overflow: hidden;
    `;

    // Viewport Container (for visual canvas)
    const viewport = document.createElement('div');
    viewport.className = 'learnit-course-viewport';
    viewport.style.cssText = `
      flex: ${isStacked ? 'none' : '1'};
      height: ${isStacked ? '360px' : '100%'};
      min-width: 0;
      position: relative;
      background: #02040a;
      overflow: hidden;
    `;
    const canvas = document.createElement('canvas');
    canvas.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: block;
    `;
    viewport.appendChild(canvas);
    this.viewportEl = viewport;
    this.canvas = canvas;
    mainBody.appendChild(viewport);

    // Lesson Panel (Lesson content, controls, checkpoint)
    const lessonPanel = document.createElement('div');
    lessonPanel.className = 'learnit-course-panel';
    lessonPanel.style.cssText = `
      width: ${isStacked ? '100%' : '380px'};
      min-width: ${isStacked ? 'auto' : '300px'};
      max-width: ${isStacked ? 'none' : '460px'};
      background: ${surface};
      border-left: ${isStacked ? 'none' : `1px solid ${border}`};
      border-top: ${isStacked ? `1px solid ${border}` : 'none'};
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      padding: 20px;
      box-sizing: border-box;
      gap: 16px;
      z-index: 5;
    `;

    this.titleEl = document.createElement('h3');
    this.titleEl.style.cssText = `margin:0; font-size:1.15rem; font-weight:700; color:#ffffff; line-height:1.3;`;
    lessonPanel.appendChild(this.titleEl);

    this.contentEl = document.createElement('div');
    this.contentEl.className = 'learnit-lesson-content';
    this.contentEl.style.cssText = `
      font-size: 0.85rem;
      line-height: 1.6;
      color: #cbd5e1;
    `;
    lessonPanel.appendChild(this.contentEl);

    this.controlsContainerEl = document.createElement('div');
    this.controlsContainerEl.className = 'learnit-lesson-controls';
    this.controlsContainerEl.style.cssText = `display: flex; flex-direction: column; gap: 12px;`;
    lessonPanel.appendChild(this.controlsContainerEl);

    this.checkpointContainerEl = document.createElement('div');
    this.checkpointContainerEl.className = 'learnit-lesson-checkpoint';
    lessonPanel.appendChild(this.checkpointContainerEl);

    this.lessonPanelEl = lessonPanel;
    mainBody.appendChild(lessonPanel);
    root.appendChild(mainBody);

    // Navigation Footer
    if (this.options.showNavigation !== false) {
      const footer = document.createElement('div');
      footer.className = 'learnit-course-footer';
      footer.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 18px;
        background: ${surface};
        border-top: 1px solid ${border};
        z-index: 10;
      `;
      footer.innerHTML = `
        <button class="learnit-btn-prev" style="
          background: #1e293b;
          border: 1px solid #334155;
          color: #e2e8f0;
          padding: 6px 14px;
          border-radius: 6px;
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s;
        ">← Previous</button>
        <span class="learnit-step-indicator" style="font-size:0.75rem; font-weight:600; color:#94a3b8;">Step 1</span>
        <button class="learnit-btn-next" style="
          background: ${accent};
          border: 1px solid ${accent};
          color: #080c14;
          padding: 6px 18px;
          border-radius: 6px;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.15s;
        ">Next →</button>
      `;

      this.btnPrev = footer.querySelector('.learnit-btn-prev') as HTMLButtonElement;
      this.btnNext = footer.querySelector('.learnit-btn-next') as HTMLButtonElement;
      this.stepIndicatorEl = footer.querySelector('.learnit-step-indicator') as HTMLSpanElement;

      this.btnPrev.addEventListener('click', () => this.previousStep());
      this.btnNext.addEventListener('click', () => this.nextStep());

      root.appendChild(footer);
    }

    this.container.appendChild(root);
  }

  public async goToStep(index: number): Promise<void> {
    if (!this.course.steps || this.course.steps.length === 0) return;
    const clamped = Math.max(0, Math.min(this.course.steps.length - 1, index));
    this.currentStepIndex = clamped;
    const step = this.course.steps[clamped];

    if (this.options.onStepChange) {
      this.options.onStepChange(clamped, step);
    }

    // Update Header Progress Dots
    if (this.progressDotsContainer) {
      this.progressDotsContainer.innerHTML = '';
      this.course.steps.forEach((s, idx) => {
        const dot = document.createElement('div');
        const isActive = idx === clamped;
        const isCompleted = idx < clamped || this.checkpointSolved[s.id];
        dot.style.cssText = `
          width: ${isActive ? '22px' : '8px'};
          height: 8px;
          border-radius: 4px;
          background: ${isActive ? (this.course.theme?.accentColor || '#38bdf8') : isCompleted ? '#10b981' : '#334155'};
          cursor: pointer;
          transition: all 0.25s ease;
        `;
        dot.title = `Go to Step ${idx + 1}: ${s.title}`;
        dot.addEventListener('click', () => this.goToStep(idx));
        this.progressDotsContainer?.appendChild(dot);
      });
    }

    // Update Navigation Buttons & Indicator
    if (this.btnPrev && this.btnNext && this.stepIndicatorEl) {
      this.btnPrev.disabled = clamped === 0;
      this.btnPrev.style.opacity = clamped === 0 ? '0.4' : '1';
      this.btnPrev.style.cursor = clamped === 0 ? 'not-allowed' : 'pointer';

      const isLast = clamped === this.course.steps.length - 1;
      this.btnNext.textContent = isLast ? 'Complete Course 🎉' : 'Next Step →';
      this.stepIndicatorEl.textContent = `Step ${clamped + 1} of ${this.course.steps.length}`;
    }

    // Update Lesson Content
    if (this.titleEl) {
      this.titleEl.textContent = step.title;
    }
    if (this.contentEl) {
      this.contentEl.innerHTML = this.renderMarkdownAndMath(step.content);
    }

    // Update or Load Visual Scene
    await this.updateSceneForStep(step);

    // Render Controls
    this.renderControls(step.controls || []);

    // Render Checkpoint
    this.renderCheckpoint(step);

    // Synchronize visual geometry to controls
    this.syncDynamicSceneControls();

    // Call custom setupVisual if present
    if (typeof step.setupVisual === 'function' && this.engine) {
      step.setupVisual({
        engine: this.engine,
        scene: this.engine.scene,
        parsedScene: this.parsedScene,
        controls: this.controlValues
      });
    }
  }

  public nextStep(): void {
    if (this.currentStepIndex >= this.course.steps.length - 1) {
      if (this.options.onCourseComplete) {
        this.options.onCourseComplete();
      }
      return;
    }
    this.goToStep(this.currentStepIndex + 1);
  }

  public previousStep(): void {
    if (this.currentStepIndex > 0) {
      this.goToStep(this.currentStepIndex - 1);
    }
  }

  public getCurrentStep(): CourseStepIR | null {
    return this.course.steps[this.currentStepIndex] || null;
  }

  private async updateSceneForStep(step: CourseStepIR): Promise<void> {
    const sceneSource = step.scene || this.course.defaultScene;
    if (!sceneSource || !this.canvas) return;

    let sceneIR: SceneIR | null = null;

    if (typeof sceneSource === 'string') {
      if (sceneSource !== this.currentSceneUrl) {
        try {
          const res = await fetch(sceneSource);
          sceneIR = await res.json();
          this.currentSceneUrl = sceneSource;
        } catch (err) {
          console.error('[CourseRunner] Failed loading step scene URL:', sceneSource, err);
          return;
        }
      }
    } else {
      sceneIR = sceneSource;
      this.currentSceneUrl = null;
    }

    if (sceneIR) {
      this.parsedScene = SceneParser.parse(sceneIR);
      if (this.engine) {
        this.engine.scene = this.parsedScene.scene;
        this.engine.render();
      } else {
        const renderer = new Canvas2DRenderer();
        this.engine = new Engine({
          canvas: this.canvas,
          scene: this.parsedScene.scene,
          renderer,
          autoResize: true
        });
        this.engine.start();
      }
    }

    // Apply named state if configured for this step
    if (step.initialState && this.parsedScene) {
      this.parsedScene.applyState(step.initialState);
      this.engine?.render();
    }
  }

  private renderControls(controls: CourseControlIR[]): void {
    if (!this.controlsContainerEl) return;
    this.controlsContainerEl.innerHTML = '';
    if (!controls || controls.length === 0 || this.options.showControls === false) return;

    const group = document.createElement('div');
    group.style.cssText = `
      background: rgba(30, 41, 59, 0.5);
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    `;

    const title = document.createElement('div');
    title.style.cssText = `font-size:0.75rem; font-weight:700; text-transform:uppercase; color:#94a3b8;`;
    title.textContent = 'Interactive Controls';
    group.appendChild(title);

    controls.forEach((ctrl) => {
      const row = document.createElement('div');
      row.style.cssText = `display: flex; flex-direction: column; gap: 4px;`;

      const initialVal = this.controlValues[ctrl.id] ?? ctrl.value ?? ctrl.min ?? 0;
      this.controlValues[ctrl.id] = initialVal;

      if (ctrl.type === 'slider') {
        const labelRow = document.createElement('div');
        labelRow.style.cssText = `display: flex; justify-content: space-between; font-size: 0.76rem; color: #cbd5e1; font-weight: 600;`;
        labelRow.innerHTML = `<span>${this.escapeHtml(ctrl.label)}</span><span id="val_${ctrl.id}" style="color:#38bdf8;">${initialVal}${ctrl.unit || ''}</span>`;

        const slider = document.createElement('input');
        slider.type = 'range';
        slider.min = String(ctrl.min ?? 0);
        slider.max = String(ctrl.max ?? 100);
        slider.step = String(ctrl.step ?? 1);
        slider.value = String(initialVal);
        slider.style.cssText = `width: 100%; accent-color: #38bdf8; cursor: pointer;`;

        slider.addEventListener('input', (e) => {
          const val = parseFloat((e.target as HTMLInputElement).value);
          this.controlValues[ctrl.id] = val;
          const valLabel = labelRow.querySelector(`#val_${ctrl.id}`);
          if (valLabel) valLabel.textContent = `${val}${ctrl.unit || ''}`;

          this.syncDynamicSceneControls(ctrl.id, val);

          if (this.options.onControlChange) {
            this.options.onControlChange(ctrl.id, val);
          }
          this.engine?.render();
        });

        row.appendChild(labelRow);
        row.appendChild(slider);
      } else if (ctrl.type === 'button') {
        const btn = document.createElement('button');
        btn.textContent = ctrl.label;
        btn.style.cssText = `
          background: #1e293b;
          border: 1px solid #38bdf8;
          color: #38bdf8;
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 0.76rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s;
        `;
        btn.addEventListener('click', () => {
          const val = ctrl.value ?? true;
          this.controlValues[ctrl.id] = val;
          btn.style.background = 'rgba(56, 189, 248, 0.25)';
          btn.style.borderColor = '#38bdf8';
          btn.textContent = '✓ ' + ctrl.label;

          // Highlight algebraic proof lines on canvas
          if (this.parsedScene) {
            const p2 = this.parsedScene.entityMap.get('proof_line2');
            if (p2 && p2.primitives[0]) (p2.primitives[0] as any).color = '#fde047';
            const p6 = this.parsedScene.entityMap.get('proof_line6');
            if (p6 && p6.primitives[0]) (p6.primitives[0] as any).color = '#22c55e';
            const rectBase = this.parsedScene.entityMap.get('rect_base');
            if (rectBase && rectBase.primitives[0]) (rectBase.primitives[0] as any).stroke = '#38bdf8';
            const rectStripR = this.parsedScene.entityMap.get('rect_strip_right');
            if (rectStripR && rectStripR.primitives[0]) (rectStripR.primitives[0] as any).stroke = '#34d399';
            const rectStripT = this.parsedScene.entityMap.get('rect_strip_top');
            if (rectStripT && rectStripT.primitives[0]) (rectStripT.primitives[0] as any).stroke = '#f59e0b';
          }
          this.engine?.render();

          if (this.options.onControlChange) {
            this.options.onControlChange(ctrl.id, val);
          }
        });
        row.appendChild(btn);
      }
      group.appendChild(row);
    });

    this.controlsContainerEl.appendChild(group);
    this.syncDynamicSceneControls();
    this.engine?.render();
  }

  private syncDynamicSceneControls(ctrlId?: string, val?: any): void {
    if (!this.parsedScene) return;
    const entityMap = this.parsedScene.entityMap;

    // 1. Calculus geometric model (growing rectangle proof)
    if (entityMap.has('rect_base')) {
      const u = Number(this.controlValues['slider_u'] ?? 240);
      const v = Number(this.controlValues['slider_v'] ?? 180);
      const du = Number(this.controlValues['slider_delta_u'] ?? 40);
      const dv = Number(this.controlValues['slider_delta_v'] ?? 30);
      const x0 = 180;
      const y0 = 210;

      // Base rectangle u · v
      const rectBase = entityMap.get('rect_base');
      if (rectBase && rectBase.primitives[0]) {
        (rectBase.primitives[0] as any).width = u;
        (rectBase.primitives[0] as any).height = v;
        rectBase.transform.markDirty();
      }
      const rectBaseLabel = entityMap.get('rect_base_label');
      if (rectBaseLabel) {
        rectBaseLabel.transform.setPosition(x0 + u / 2, y0 + v / 2);
        rectBaseLabel.transform.markDirty();
      }

      // Right differential strip: height v, width du at (x0 + u, y0)
      const rectStripRight = entityMap.get('rect_strip_right');
      if (rectStripRight && rectStripRight.primitives[0]) {
        rectStripRight.transform.setPosition(x0 + u, y0);
        (rectStripRight.primitives[0] as any).width = du;
        (rectStripRight.primitives[0] as any).height = v;
        rectStripRight.transform.markDirty();
      }
      const rectStripRightLabel = entityMap.get('rect_strip_right_label');
      if (rectStripRightLabel) {
        rectStripRightLabel.transform.setPosition(x0 + u + du / 2, y0 + v / 2);
        rectStripRightLabel.transform.markDirty();
      }

      // Top differential strip: width u, height dv at (x0, y0 + v)
      const rectStripTop = entityMap.get('rect_strip_top');
      if (rectStripTop && rectStripTop.primitives[0]) {
        rectStripTop.transform.setPosition(x0, y0 + v);
        (rectStripTop.primitives[0] as any).width = u;
        (rectStripTop.primitives[0] as any).height = dv;
        rectStripTop.transform.markDirty();
      }
      const rectStripTopLabel = entityMap.get('rect_strip_top_label');
      if (rectStripTopLabel) {
        rectStripTopLabel.transform.setPosition(x0 + u / 2, y0 + v + dv / 2);
        rectStripTopLabel.transform.markDirty();
      }

      // Corner vanishing strip: width du, height dv at (x0 + u, y0 + v)
      const rectCorner = entityMap.get('rect_corner');
      if (rectCorner && rectCorner.primitives[0]) {
        rectCorner.transform.setPosition(x0 + u, y0 + v);
        (rectCorner.primitives[0] as any).width = du;
        (rectCorner.primitives[0] as any).height = dv;
        rectCorner.transform.markDirty();
      }
      const rectCornerLabel = entityMap.get('rect_corner_label');
      if (rectCornerLabel) {
        rectCornerLabel.transform.setPosition(x0 + u + du / 2, y0 + v + dv / 2);
        rectCornerLabel.transform.markDirty();
      }

      // Dimension lines & labels
      const dimU = entityMap.get('dim_u_arrow');
      if (dimU && dimU.primitives[0]) {
        const prim = dimU.primitives[0] as any;
        if (prim.start?.set) prim.start.set(x0, 505);
        if (prim.end?.set) prim.end.set(x0 + u, 505);
      }
      const dimULabel = entityMap.get('dim_u_label');
      if (dimULabel) {
        dimULabel.transform.setPosition(x0 + u / 2, 530);
        dimULabel.transform.markDirty();
        if (dimULabel.primitives[0]) {
          (dimULabel.primitives[0] as any).text = `Width: u = ${Math.round(u)}px`;
        }
      }

      const dimDu = entityMap.get('dim_du_arrow');
      if (dimDu && dimDu.primitives[0]) {
        const prim = dimDu.primitives[0] as any;
        if (prim.start?.set) prim.start.set(x0 + u, 505);
        if (prim.end?.set) prim.end.set(x0 + u + du, 505);
      }
      const dimDuLabel = entityMap.get('dim_du_label');
      if (dimDuLabel) {
        dimDuLabel.transform.setPosition(x0 + u + du / 2, 530);
        dimDuLabel.transform.markDirty();
        if (dimDuLabel.primitives[0]) {
          (dimDuLabel.primitives[0] as any).text = `Δu = ${Math.round(du)}px`;
        }
      }

      const dimV = entityMap.get('dim_v_arrow');
      if (dimV && dimV.primitives[0]) {
        const prim = dimV.primitives[0] as any;
        if (prim.start?.set) prim.start.set(145, y0);
        if (prim.end?.set) prim.end.set(145, y0 + v);
      }
      const dimVLabel = entityMap.get('dim_v_label');
      if (dimVLabel) {
        dimVLabel.transform.setPosition(115, y0 + v / 2);
        dimVLabel.transform.markDirty();
        if (dimVLabel.primitives[0]) {
          (dimVLabel.primitives[0] as any).text = `v = ${Math.round(v)}px`;
        }
      }

      const dimDv = entityMap.get('dim_dv_arrow');
      if (dimDv && dimDv.primitives[0]) {
        const prim = dimDv.primitives[0] as any;
        if (prim.start?.set) prim.start.set(145, y0 + v);
        if (prim.end?.set) prim.end.set(145, y0 + v + dv);
      }
      const dimDvLabel = entityMap.get('dim_dv_label');
      if (dimDvLabel) {
        dimDvLabel.transform.setPosition(115, y0 + v + dv / 2);
        dimDvLabel.transform.markDirty();
        if (dimDvLabel.primitives[0]) {
          (dimDvLabel.primitives[0] as any).text = `Δv = ${Math.round(dv)}px`;
        }
      }
    }

    // 2. Generic target entity binding if configured
    if (ctrlId) {
      const step = this.getCurrentStep();
      const ctrl = step?.controls?.find(c => c.id === ctrlId);
      if (ctrl && ctrl.targetEntityId) {
        const ent = entityMap.get(ctrl.targetEntityId);
        if (ent && ctrl.targetProperty) {
          const prop = ctrl.targetProperty;
          if (prop === 'x' || prop === 'position.x') {
            ent.transform.position.x = Number(val);
            ent.transform.markDirty();
          } else if (prop === 'y' || prop === 'position.y') {
            ent.transform.position.y = Number(val);
            ent.transform.markDirty();
          } else if (prop === 'rotation') {
            ent.transform.rotation = Number(val);
            ent.transform.markDirty();
          } else if (prop === 'scale') {
            ent.transform.scale.set(Number(val), Number(val));
            ent.transform.markDirty();
          } else if (prop === 'opacity') {
            ent.opacity = Number(val);
          } else if (ent.primitives.length > 0 && prop in ent.primitives[0]) {
            (ent.primitives[0] as any)[prop] = val;
            ent.transform.markDirty();
          } else {
            (ent as any)[prop] = val;
          }
        }
      }
    }
  }

  private renderCheckpoint(step: CourseStepIR): void {
    if (!this.checkpointContainerEl) return;
    this.checkpointContainerEl.innerHTML = '';
    const cp = step.checkpoint;
    if (!cp) return;

    const isSolved = this.checkpointSolved[step.id];

    const box = document.createElement('div');
    box.style.cssText = `
      background: ${isSolved ? 'rgba(16, 185, 129, 0.12)' : 'rgba(30, 41, 59, 0.6)'};
      border: 1px solid ${isSolved ? '#10b981' : 'rgba(56, 189, 248, 0.3)'};
      border-radius: 8px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    `;

    box.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between;">
        <span style="font-size:0.75rem; font-weight:700; text-transform:uppercase; color:${isSolved ? '#34d399' : '#38bdf8'};">
          ${isSolved ? '✅ Checkpoint Completed' : '🎯 Interactive Checkpoint'}
        </span>
        ${cp.hint ? `<button class="learnit-btn-hint" style="background:none; border:none; color:#94a3b8; font-size:0.7rem; cursor:pointer; text-decoration:underline;">Need a Hint?</button>` : ''}
      </div>
      <div style="font-size:0.82rem; color:#e2e8f0; line-height:1.4;">${this.renderMarkdownAndMath(cp.prompt)}</div>
      ${cp.hint ? `<div class="learnit-hint-box" style="display:none; font-size:0.75rem; color:#fef08a; background:rgba(234,179,8,0.1); border:1px solid rgba(234,179,8,0.3); border-radius:4px; padding:6px 10px;">💡 <b>Hint:</b> ${this.renderMarkdownAndMath(cp.hint)}</div>` : ''}
      <button class="learnit-btn-check" style="
        background: ${isSolved ? '#10b981' : '#0284c7'};
        border: none;
        color: #ffffff;
        padding: 6px 12px;
        border-radius: 6px;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
        margin-top: 4px;
      ">${isSolved ? 'Check Again' : 'Check My Solution'}</button>
      <div class="learnit-check-status" style="font-size:0.76rem; font-weight:600; display:none;"></div>
    `;

    const btnHint = box.querySelector('.learnit-btn-hint') as HTMLButtonElement | null;
    const hintBox = box.querySelector('.learnit-hint-box') as HTMLDivElement | null;
    if (btnHint && hintBox) {
      btnHint.addEventListener('click', () => {
        const isHidden = hintBox.style.display === 'none';
        hintBox.style.display = isHidden ? 'block' : 'none';
        btnHint.textContent = isHidden ? 'Hide Hint' : 'Need a Hint?';
      });
    }

    const btnCheck = box.querySelector('.learnit-btn-check') as HTMLButtonElement;
    const statusBox = box.querySelector('.learnit-check-status') as HTMLDivElement;

    btnCheck.addEventListener('click', () => {
      let passed = true;
      if (typeof cp.validate === 'function') {
        passed = cp.validate(this.controlValues, this.parsedScene);
      } else if (typeof cp.validate === 'string') {
        try {
          const fn = new Function('values', 'state', `with(values) { return (${cp.validate}); }`);
          passed = !!fn(this.controlValues, this.parsedScene);
        } catch {
          passed = false;
        }
      }

      statusBox.style.display = 'block';
      if (passed) {
        this.checkpointSolved[step.id] = true;
        statusBox.style.color = '#34d399';
        statusBox.textContent = cp.successMessage || '🎉 Correct! You mastered this concept. You can proceed to the next step.';
        btnCheck.style.background = '#10b981';
        btnCheck.textContent = 'Verified ✓';
        if (this.options.onCheckpointComplete) {
          this.options.onCheckpointComplete(step.id, true);
        }
      } else {
        statusBox.style.color = '#f87171';
        statusBox.textContent = 'Not quite there yet. Try adjusting the parameters or check the hint!';
        if (this.options.onCheckpointComplete) {
          this.options.onCheckpointComplete(step.id, false);
        }
      }
    });

    this.checkpointContainerEl.appendChild(box);
  }

  private renderMarkdownAndMath(text: string): string {
    if (!text) return '';

    // Render LaTeX Math: Display mode $$ ... $$
    let parsed = text.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) => {
      try {
        return katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false });
      } catch {
        return `<code>${tex}</code>`;
      }
    });

    // Render LaTeX Math: Inline mode $ ... $
    parsed = parsed.replace(/\$([^\$\n]+?)\$/g, (_, tex) => {
      try {
        return katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false });
      } catch {
        return `<code>${tex}</code>`;
      }
    });

    // Simple markdown formatting
    parsed = parsed
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/\*([^*]+)\*/g, '<i>$1</i>')
      .replace(/`([^`]+)`/g, '<code style="background:rgba(56,189,248,0.1); color:#38bdf8; padding:2px 4px; border-radius:4px; font-size:0.85em;">$1</code>')
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/\n/g, '<br/>');

    return parsed;
  }

  private escapeHtml(str: string): string {
    return (str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  private bindKeyboard(): void {
    if (this.options.enableKeyboard === false || typeof window === 'undefined') return;
    window.addEventListener('keydown', (e) => {
      // Don't trigger if user is typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 'ArrowRight') {
        this.nextStep();
      } else if (e.key === 'ArrowLeft') {
        this.previousStep();
      }
    });
  }

  public dispose(): void {
    if (this.engine) {
      this.engine.dispose();
      this.engine = null;
    }
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}
