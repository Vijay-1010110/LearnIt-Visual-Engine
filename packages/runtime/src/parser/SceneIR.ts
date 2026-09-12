export interface SceneIRCircle {
  type: 'circle';
  radius: number;
  fill?: string | null;
  stroke?: string | null;
  strokeWidth?: number;
}

export interface SceneIRRectangle {
  type: 'rectangle';
  width: number;
  height: number;
  cornerRadius?: number;
  anchor?: [number, number];
  fill?: string | null;
  stroke?: string | null;
  strokeWidth?: number;
}

export interface SceneIRLine {
  type: 'line';
  start: [number, number];
  end: [number, number];
  color?: string;
  width?: number;
  dash?: number[];
  cap?: 'butt' | 'round' | 'square';
}

export interface SceneIRArrow {
  type: 'arrow';
  start: [number, number];
  end: [number, number];
  color?: string;
  width?: number;
  headLength?: number;
  doubleHeaded?: boolean;
}

export interface SceneIRText {
  type: 'text';
  text: string;
  fontSize?: number;
  fontWeight?: string;
  color?: string;
  background?: string;
  padding?: number;
  cornerRadius?: number;
  align?: 'left' | 'center' | 'right';
  baseline?: 'top' | 'middle' | 'bottom';
}

export interface SceneIRPolygon {
  type: 'polygon';
  points: [number, number][];
  fill?: string | null;
  stroke?: string | null;
  strokeWidth?: number;
  opacity?: number;
}

export interface SceneIRAsset {
  type: 'asset';
  model: string;
  scale?: number | [number, number];
  scaleX?: number;
  scaleY?: number;
  color?: string;
  secondaryColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  flipX?: boolean;
  flipY?: boolean;
  wireframe?: boolean;
  opacity?: number;
  [key: string]: any;
}

export interface SceneIRCustom {
  type: string;
  [key: string]: any;
}

export type SceneIRPrimitive =
  | SceneIRCircle
  | SceneIRRectangle
  | SceneIRLine
  | SceneIRArrow
  | SceneIRText
  | SceneIRPolygon
  | SceneIRAsset
  | SceneIRCustom;

export interface SceneIREntity {
  id: string;
  name?: string;
  parent?: string;
  transform?: {
    position?: [number, number];
    rotation?: number; // radians
    rotationDeg?: number; // degrees
    scale?: number | [number, number];
  };
  opacity?: number;
  visible?: boolean;
  primitives?: SceneIRPrimitive[];
  asset?: string | (Omit<SceneIRAsset, 'type'> & { type?: 'asset' });
}

export interface SceneIRRelationship {
  type: 'above' | 'below' | 'rightOf' | 'leftOf' | 'centeredOn';
  source: string; // entity id
  target: string; // entity id
  margin?: number;
}

export interface SceneIRStateOverride {
  opacity?: number;
  visible?: boolean;
  position?: [number, number];
}

export interface SceneIRState {
  name: string;
  description?: string;
  overrides: Record<string, SceneIRStateOverride>; // key is entity id
}

export interface SceneIRControl {
  id: string;
  type: 'button' | 'slider' | 'toggle' | 'chip';
  label: string;
  description: string;
  action?: string; // e.g. 'jump_next', 'reset', 'apply_state', 'play_pause'
  targetState?: string;
  payload?: any;
}

export interface SceneIR {
  version: '1.0';
  id: string;
  title: string;
  description?: string;
  dimensions?: {
    width: number;
    height: number;
  };
  backgroundColor?: string;
  entities: SceneIREntity[];
  relationships?: SceneIRRelationship[];
  states?: Record<string, SceneIRState>;
  controls?: SceneIRControl[];
}
