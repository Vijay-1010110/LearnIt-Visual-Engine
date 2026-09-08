import { SceneIR } from '../parser/SceneIR';

export interface CourseTheme {
  accentColor?: string;
  background?: string;
  surfaceColor?: string;
  textColor?: string;
  borderColor?: string;
}

export interface CourseControlIR {
  id: string;
  type: 'slider' | 'button' | 'toggle' | 'select';
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value?: any;
  unit?: string;
  options?: Array<{ label: string; value: any }>;
  targetEntityId?: string;
  targetProperty?: string;
}

export interface CourseCheckpointIR {
  prompt: string;
  validate?: string | ((values: Record<string, any>, state: any) => boolean);
  hint?: string;
  solution?: string;
  successMessage?: string;
}

export interface CourseStepIR {
  id: string;
  title: string;
  content: string; // Markdown / LaTeX / HTML formatted explanation
  scene?: SceneIR | string; // Inline SceneIR definition or URL to scene JSON
  initialState?: string; // Named state defined in sceneIR.states
  controls?: CourseControlIR[];
  checkpoint?: CourseCheckpointIR;
  aiPrompts?: string[];
  setupVisual?: (context: any) => void;
}

export interface CourseIR {
  id: string;
  title: string;
  description?: string;
  author?: string;
  version?: string;
  theme?: CourseTheme;
  defaultScene?: SceneIR | string;
  steps: CourseStepIR[];
}

export interface CourseRunnerOptions {
  layout?: 'split' | 'stacked' | 'overlay';
  theme?: 'dark' | 'light' | 'auto';
  showHeader?: boolean;
  showNavigation?: boolean;
  showControls?: boolean;
  enableKeyboard?: boolean;
  onStepChange?: (stepIndex: number, step: CourseStepIR) => void;
  onCheckpointComplete?: (stepId: string, success: boolean) => void;
  onCourseComplete?: () => void;
  onControlChange?: (controlId: string, value: any) => void;
}
