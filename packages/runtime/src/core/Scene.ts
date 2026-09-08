import { Entity } from './Entity';

export interface SceneOptions {
  width?: number;
  height?: number;
  backgroundColor?: string;
}

/**
 * Root container for all visual entities, cameras, and global scene settings.
 */
export class Scene {
  public readonly root: Entity;
  public width: number;
  public height: number;
  public backgroundColor: string;

  constructor(options: SceneOptions = {}) {
    this.root = new Entity('Root');
    this.width = options.width ?? 1280;
    this.height = options.height ?? 720;
    this.backgroundColor = options.backgroundColor ?? '#0f172a'; // slate-900 default
  }

  public createEntity(name?: string): Entity {
    const entity = new Entity(name);
    this.root.addChild(entity);
    return entity;
  }

  public addEntity(entity: Entity): void {
    this.root.addChild(entity);
  }

  public findByName(name: string): Entity | null {
    return this.root.findByName(name);
  }

  /**
   * Advances animations and computes all hierarchical transforms.
   */
  public update(_dt: number): void {
    // Propagate transforms and compute world matrices starting from root
    this.root.updateTransform();
  }
}
