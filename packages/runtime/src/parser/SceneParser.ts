import { Scene } from '../core/Scene';
import { Entity } from '../core/Entity';
import { FluentEntity } from '../controller/FluentEntity';
import { SceneIR, SceneIREntity, SceneIRPrimitive } from './SceneIR';
import { PrimitiveRegistry, PrimitiveFactory, DrawHandler } from '../primitives/PrimitiveRegistry';
import { Primitive } from '../primitives/Primitive';
import { Asset } from '../primitives/Asset';

export interface ParsedSceneResult {
  scene: Scene;
  ir: SceneIR;
  entityMap: Map<string, Entity>;
  applyState: (stateName: string) => boolean;
}

export class SceneParser {
  /**
   * Parses a declarative Scene IR object or JSON string into an executable Scene.
   */
  public static parse(input: SceneIR | string): ParsedSceneResult {
    const ir: SceneIR = typeof input === 'string' ? JSON.parse(input) : input;

    const width = ir.dimensions?.width ?? 1280;
    const height = ir.dimensions?.height ?? 720;
    const backgroundColor = ir.backgroundColor ?? '#040711';

    const scene = new Scene({
      width,
      height,
      backgroundColor
    });

    const entityMap = new Map<string, Entity>();
    const entityDefs = new Map<string, SceneIREntity>();

    // 1. First pass: Instantiate all entities
    for (const def of ir.entities) {
      const entity = new Entity(def.name || def.id);

      if (def.transform) {
        if (def.transform.position) {
          entity.transform.setPosition(def.transform.position[0], def.transform.position[1]);
        }
        if (def.transform.rotation !== undefined) {
          entity.transform.setRotation(def.transform.rotation);
        } else if (def.transform.rotationDeg !== undefined) {
          entity.transform.setRotation((def.transform.rotationDeg * Math.PI) / 180);
        }
        if (def.transform.scale !== undefined) {
          if (Array.isArray(def.transform.scale)) {
            entity.transform.setScale(def.transform.scale[0], def.transform.scale[1]);
          } else {
            entity.transform.setScale(def.transform.scale);
          }
        }
      }

      if (def.opacity !== undefined) {
        entity.opacity = def.opacity;
      }
      if (def.visible !== undefined) {
        entity.visible = def.visible;
      }

      // Attach primitives
      if (def.primitives) {
        for (const primDef of def.primitives) {
          const prim = SceneParser.createPrimitive(primDef);
          if (prim) {
            entity.addPrimitive(prim);
          }
        }
      }

      // Attach entity-level shorthand asset
      if (def.asset) {
        if (typeof def.asset === 'string') {
          entity.addPrimitive(new Asset({ model: def.asset }));
        } else if (typeof def.asset === 'object') {
          entity.addPrimitive(new Asset(def.asset as any));
        }
      }

      entityMap.set(def.id, entity);
      entityDefs.set(def.id, def);
    }

    // 2. Second pass: Establish parent-child hierarchy
    for (const [id, def] of entityDefs) {
      const entity = entityMap.get(id)!;
      if (def.parent && entityMap.has(def.parent)) {
        const parentEntity = entityMap.get(def.parent)!;
        parentEntity.addChild(entity);
      } else {
        scene.root.addChild(entity);
      }
    }

    // 3. Third pass: Resolve declarative spatial relationships
    if (ir.relationships) {
      scene.update(0); // Update world matrices before resolving bounds
      for (const rel of ir.relationships) {
        const source = entityMap.get(rel.source);
        const target = entityMap.get(rel.target);
        if (!source || !target) continue;

        const fluentSource = new FluentEntity(source);
        const fluentTarget = new FluentEntity(target);
        const margin = rel.margin ?? 10;

        switch (rel.type) {
          case 'above':
            fluentSource.above(fluentTarget, margin);
            break;
          case 'below':
            fluentSource.below(fluentTarget, margin);
            break;
          case 'rightOf':
            fluentSource.rightOf(fluentTarget, margin);
            break;
          case 'leftOf':
            fluentSource.leftOf(fluentTarget, margin);
            break;
          case 'centeredOn':
            fluentSource.centeredOn(fluentTarget);
            break;
        }
      }
    }

    scene.update(0);

    // State applier function
    const applyState = (stateName: string): boolean => {
      if (!ir.states || !ir.states[stateName]) return false;
      const state = ir.states[stateName];
      for (const [entityId, overrides] of Object.entries(state.overrides)) {
        const entity = entityMap.get(entityId);
        if (!entity) continue;

        if (overrides.opacity !== undefined) entity.opacity = overrides.opacity;
        if (overrides.visible !== undefined) entity.visible = overrides.visible;
        if (overrides.position) {
          entity.transform.setPosition(overrides.position[0], overrides.position[1]);
        }
      }
      scene.update(0);
      return true;
    };

    return {
      scene,
      ir,
      entityMap,
      applyState
    };
  }

  /**
   * Register a custom primitive type so SceneParser and Canvas2DRenderer can parse and draw it.
   */
  public static registerPrimitive<T extends Primitive = Primitive>(
    type: string,
    factory: PrimitiveFactory<T>,
    drawHandler?: DrawHandler<T>
  ): void {
    PrimitiveRegistry.register(type, { factory: factory as PrimitiveFactory, drawHandler: drawHandler as DrawHandler });
  }

  private static createPrimitive(def: SceneIRPrimitive): any {
    return PrimitiveRegistry.create(def);
  }
}
