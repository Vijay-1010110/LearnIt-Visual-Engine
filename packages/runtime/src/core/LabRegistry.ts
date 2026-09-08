export interface LabControlDescriptor {
  id: string;
  type: 'slider' | 'select' | 'button' | 'toggle';
  label: string;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: any;
  options?: Array<{ label: string; value: any }>;
  onChange?: (value: any) => void;
}

export interface LabContext {
  canvas?: HTMLCanvasElement;
  scene?: any;
  engine?: any;
  [key: string]: any;
}

export interface LabModule {
  id: string;
  name: string;
  category?: string;
  icon?: string;
  description?: string;
  controls?: LabControlDescriptor[];
  setup(ctx: LabContext): void | Promise<void>;
  update?(dt: number, time: number): void;
  teardown?(): void;
  getTelemetry?(): Record<string, any>;
}

/**
 * Open-Closed Lab Module Registry.
 * Allows interactive mathematical, scientific, physical, or AI modules
 * to be plugged into the engine dynamically without modifying root lab files.
 */
export class LabRegistry {
  private static modules: Map<string, LabModule> = new Map();

  public static register(module: LabModule): void {
    LabRegistry.modules.set(module.id.toLowerCase(), module);
  }

  public static unregister(id: string): boolean {
    return LabRegistry.modules.delete(id.toLowerCase());
  }

  public static get(id: string): LabModule | undefined {
    return LabRegistry.modules.get(id.toLowerCase());
  }

  public static has(id: string): boolean {
    return LabRegistry.modules.has(id.toLowerCase());
  }

  public static list(): LabModule[] {
    return Array.from(LabRegistry.modules.values());
  }

  public static listIds(): string[] {
    return Array.from(LabRegistry.modules.keys());
  }

  public static getByCategory(category: string): LabModule[] {
    return LabRegistry.list().filter(m => m.category?.toLowerCase() === category.toLowerCase());
  }
}
