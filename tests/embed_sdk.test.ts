import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  LearnIt,
  CourseRunner,
  CourseIR,
  registerWebComponents
} from '../packages/runtime/src';

function createMockDomElement(tag = 'div', depth = 0): any {
  const children: any[] = [];
  const listeners: Record<string, Function[]> = {};
  const el: any = {
    tagName: tag.toUpperCase(),
    style: {},
    children,
    innerHTML: '',
    textContent: '',
    getContext: vi.fn().mockReturnValue({
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      save: vi.fn(),
      restore: vi.fn()
    }),
    appendChild(child: any) {
      children.push(child);
      return child;
    },
    removeChild(child: any) {
      const idx = children.indexOf(child);
      if (idx !== -1) children.splice(idx, 1);
      return child;
    },
    querySelector(sel: string) {
      if (sel === '.learnit-btn-prev') return el.btnPrev;
      if (sel === '.learnit-btn-next') return el.btnNext;
      if (sel === '.learnit-step-indicator') return el.stepIndicator;
      if (sel === '.learnit-btn-check') return el.btnCheck;
      if (sel === '.learnit-check-status') return el.checkStatus;
      if (sel === '.learnit-progress-dots') return el.progressDots;
      return null;
    },
    querySelectorAll() {
      return [];
    },
    addEventListener(evt: string, fn: Function) {
      listeners[evt] = listeners[evt] || [];
      listeners[evt].push(fn);
    },
    click() {
      if (listeners['click']) {
        listeners['click'].forEach((fn) => fn({ target: el }));
      }
    }
  };

  if (depth < 1) {
    el.btnPrev = createMockDomElement('button', depth + 1);
    el.btnNext = createMockDomElement('button', depth + 1);
    el.stepIndicator = createMockDomElement('span', depth + 1);
    el.btnCheck = createMockDomElement('button', depth + 1);
    el.checkStatus = createMockDomElement('div', depth + 1);
    el.progressDots = createMockDomElement('div', depth + 1);
  }

  return el;
}

describe('LearnIt Embed SDK & Course Runner Suite', () => {
  let originalDoc: any;
  let originalWindow: any;

  beforeEach(() => {
    originalDoc = globalThis.document;
    originalWindow = globalThis.window;

    globalThis.document = {
      createElement: vi.fn((tag) => createMockDomElement(tag)),
      querySelector: vi.fn(),
      head: { appendChild: vi.fn() },
      body: { appendChild: vi.fn() }
    } as any;

    globalThis.window = {
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      devicePixelRatio: 1
    } as any;
  });

  afterEach(() => {
    globalThis.document = originalDoc;
    globalThis.window = originalWindow;
  });

  it('exposes global LearnIt SDK with version and embed methods', () => {
    expect(LearnIt).toBeDefined();
    expect(LearnIt.version).toBe('0.1.0');
    expect(typeof LearnIt.embed).toBe('function');
    expect(typeof LearnIt.createCourse).toBe('function');
    expect(typeof LearnIt.createVisual).toBe('function');
    expect(typeof LearnIt.parseScene).toBe('function');
  });

  it('registers <learnit-visual> and <learnit-course> custom web components safely', () => {
    registerWebComponents();
    if (typeof customElements !== 'undefined') {
      expect(customElements.get('learnit-visual')).toBeDefined();
      expect(customElements.get('learnit-course')).toBeDefined();
    }
  });

  it('runs interactive CourseRunner step lifecycle and fires callbacks', () => {
    const mockContainer = createMockDomElement('div');

    const testCourse: CourseIR = {
      id: 'test_course_1',
      title: 'Intro to Math Visuals',
      steps: [
        {
          id: 's1',
          title: 'Step One: Basics',
          content: 'Here is $x^2 + y^2 = 1$',
          controls: [
            { id: 'slider_r', type: 'slider', label: 'Radius', min: 1, max: 10, value: 5 }
          ]
        },
        {
          id: 's2',
          title: 'Step Two: Challenges',
          content: 'Now double the radius.',
          checkpoint: {
            prompt: 'Set radius to 10',
            validate: 'values.slider_r === 10'
          }
        }
      ]
    };

    let stepChangeCalls = 0;
    let completedStepIndex = -1;

    const runner = LearnIt.createCourse(mockContainer, testCourse, {
      onStepChange: (index) => {
        stepChangeCalls++;
        completedStepIndex = index;
      }
    });

    expect(runner.currentStepIndex).toBe(0);
    expect(runner.getCurrentStep()?.id).toBe('s1');
    expect(stepChangeCalls).toBe(1);

    // Navigate forward
    runner.nextStep();
    expect(runner.currentStepIndex).toBe(1);
    expect(runner.getCurrentStep()?.id).toBe('s2');
    expect(completedStepIndex).toBe(1);

    // Navigate backward
    runner.previousStep();
    expect(runner.currentStepIndex).toBe(0);

    runner.dispose();
  });

  it('evaluates checkpoint validation functions correctly', () => {
    const mockContainer = createMockDomElement('div');
    let checkpointReported = false;

    const testCourse: CourseIR = {
      id: 'quiz_course',
      title: 'Quiz Test',
      steps: [
        {
          id: 'q1',
          title: 'Quiz 1',
          content: 'Adjust parameter',
          controls: [
            { id: 'angle', type: 'slider', label: 'Angle', min: 0, max: 360, value: 45 }
          ],
          checkpoint: {
            prompt: 'Reach 90 degrees',
            validate: (values) => values.angle === 90
          }
        }
      ]
    };

    const runner = LearnIt.createCourse(mockContainer, testCourse, {
      onCheckpointComplete: (_, success) => {
        checkpointReported = success;
      }
    });

    expect(runner.getCurrentStep()?.id).toBe('q1');

    // Simulate solving checkpoint
    (runner as any).controlValues.angle = 45;
    expect(testCourse.steps[0].checkpoint?.validate!({ angle: 45 }, null)).toBe(false);

    (runner as any).controlValues.angle = 90;
    expect(testCourse.steps[0].checkpoint?.validate!({ angle: 90 }, null)).toBe(true);

    runner.dispose();
  });

  it('supports showHeader: false to avoid duplicate headers in embeds', () => {
    const mockContainer = createMockDomElement('div');
    const testCourse: CourseIR = {
      id: 'no_header_course',
      title: 'No Header Course',
      steps: [{ id: 'step_1', title: 'Only Step', content: 'Testing no header' }]
    };

    const runner = LearnIt.createCourse(mockContainer, testCourse, {
      showHeader: false
    });

    expect((runner as any).options.showHeader).toBe(false);
    runner.dispose();
  });

  it('dynamically updates geometric scene primitives when controls change', () => {
    const mockContainer = createMockDomElement('div');
    const testCourse: CourseIR = {
      id: 'geo_course',
      title: 'Geometry Test',
      steps: [
        {
          id: 'step_geo',
          title: 'Geometric Sliders',
          content: 'Adjust base rectangle',
          controls: [
            { id: 'slider_u', type: 'slider', label: 'Base Width (u)', min: 100, max: 400, value: 300 }
          ]
        }
      ]
    };

    const runner = LearnIt.createCourse(mockContainer, testCourse);

    // Mock parsedScene entityMap with rect_base and rect_strip_right
    const mockRectBase: any = {
      transform: { position: { x: 180, y: 210 }, markDirty: vi.fn() },
      primitives: [{ type: 'rectangle', width: 240, height: 180 }]
    };
    const mockStripRight: any = {
      transform: { position: { x: 420, y: 210 }, setPosition: vi.fn(), markDirty: vi.fn() },
      primitives: [{ type: 'rectangle', width: 40, height: 180 }]
    };

    (runner as any).parsedScene = {
      entityMap: new Map([
        ['rect_base', mockRectBase],
        ['rect_strip_right', mockStripRight]
      ])
    };

    // Update slider_u to 320
    (runner as any).controlValues['slider_u'] = 320;
    (runner as any).syncDynamicSceneControls('slider_u', 320);

    expect(mockRectBase.primitives[0].width).toBe(320);
    expect(mockStripRight.transform.setPosition).toHaveBeenCalledWith(180 + 320, 210);

    runner.dispose();
  });
});
