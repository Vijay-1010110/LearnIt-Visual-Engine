import { LearnIt, EmbedResult } from './LearnItEmbed';
import { CourseRunner } from '../course/CourseRunner';

const CustomElementBase: typeof HTMLElement =
  typeof HTMLElement !== 'undefined'
    ? HTMLElement
    : (class {} as unknown as typeof HTMLElement);

/**
 * <learnit-visual> Web Component.
 * Enables zero-boilerplate visual embeds in HTML, WordPress, React, Vue, Svelte:
 * <learnit-visual src="/scenes/vector_math.json" controls></learnit-visual>
 */
export class LearnItVisualElement extends CustomElementBase {
  static get observedAttributes() {
    return ['src', 'scene', 'controls', 'renderer', 'background'];
  }

  private embedInstance: EmbedResult | null = null;

  connectedCallback() {
    this.render();
  }

  disconnectedCallback() {
    if (this.embedInstance) {
      this.embedInstance.dispose();
      this.embedInstance = null;
    }
  }

  attributeChangedCallback(name: string, oldVal: string, newVal: string) {
    if (oldVal !== newVal && this.isConnected) {
      this.render();
    }
  }

  private async render() {
    const src = this.getAttribute('src') || this.getAttribute('scene');
    let sceneData: any = src;

    // Check if inline JSON was passed inside <script type="application/json">
    const inlineScript = this.querySelector('script[type="application/json"]');
    if (inlineScript && inlineScript.textContent) {
      try {
        sceneData = JSON.parse(inlineScript.textContent.trim());
      } catch (err) {
        console.error('[<learnit-visual>] Error parsing inline JSON:', err);
      }
    }

    if (!sceneData) return;

    if (this.embedInstance) {
      this.embedInstance.dispose();
      this.embedInstance = null;
    }

    this.style.display = this.style.display || 'block';
    this.style.position = this.style.position || 'relative';
    this.style.minHeight = this.style.minHeight || '320px';

    const controls = this.hasAttribute('controls');
    const renderer = (this.getAttribute('renderer') as any) || 'canvas2d';
    const backgroundColor = this.getAttribute('background') || undefined;

    try {
      this.embedInstance = await LearnIt.embed(this, {
        scene: sceneData,
        controls,
        renderer,
        backgroundColor
      });
    } catch (err) {
      console.error('[<learnit-visual>] Failed to mount scene:', err);
    }
  }
}

/**
 * <learnit-course> Web Component.
 * Embeds an interactive course player into any page:
 * <learnit-course src="/courses/calculus.json" layout="split"></learnit-course>
 */
export class LearnItCourseElement extends CustomElementBase {
  static get observedAttributes() {
    return ['src', 'layout'];
  }

  private runner: CourseRunner | null = null;

  connectedCallback() {
    this.render();
  }

  disconnectedCallback() {
    if (this.runner) {
      this.runner.dispose();
      this.runner = null;
    }
  }

  attributeChangedCallback(name: string, oldVal: string, newVal: string) {
    if (oldVal !== newVal && this.isConnected) {
      this.render();
    }
  }

  private render() {
    const src = this.getAttribute('src');
    if (!src) return;

    if (this.runner) {
      this.runner.dispose();
      this.runner = null;
    }

    this.style.display = this.style.display || 'block';
    this.style.position = this.style.position || 'relative';
    this.style.minHeight = this.style.minHeight || '500px';

    const layout = (this.getAttribute('layout') as any) || 'split';

    this.runner = LearnIt.createCourse(this, src, { layout });
  }
}

// Auto-register Custom Elements if running in browser
export function registerWebComponents(): void {
  if (typeof customElements !== 'undefined') {
    if (!customElements.get('learnit-visual')) {
      customElements.define('learnit-visual', LearnItVisualElement);
    }
    if (!customElements.get('learnit-course')) {
      customElements.define('learnit-course', LearnItCourseElement);
    }
  }
}

registerWebComponents();
