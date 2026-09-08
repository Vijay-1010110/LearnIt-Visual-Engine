import { SceneParser } from '../../../runtime/src/parser/SceneParser';
import { SceneIR } from '../../../runtime/src/parser/SceneIR';
import { AABB } from '../../../runtime/src/math/AABB';
import { TextLabel } from '../../../runtime/src/primitives/TextLabel';

export interface ValidationIssue {
  type: 'LABEL_OVERLAP' | 'GEOMETRY_OCCLUSION' | 'OUT_OF_BOUNDS';
  severity: 'high' | 'medium' | 'warning';
  entityA: string;
  entityB?: string;
  message: string;
  suggestedFix?: string;
}

export interface ValidationReport {
  isValid: boolean;
  issueCount: number;
  issues: ValidationIssue[];
}

export class ConflictDetector {
  /**
   * Performs deterministic spatial collision and boundary audits on a Scene IR.
   */
  public static audit(ir: SceneIR): ValidationReport {
    const issues: ValidationIssue[] = [];

    const width = ir.dimensions?.width ?? 1280;
    const height = ir.dimensions?.height ?? 720;
    const viewportBox = new AABB(0, 0, width, height);

    // Parse scene to resolve all matrix transforms
    const parsed = SceneParser.parse(ir);
    const scene = parsed.scene;
    scene.update(0);

    const textNodes: Array<{ id: string; box: AABB }> = [];
    const shapeNodes: Array<{ id: string; box: AABB }> = [];

    // 1. Collect world-space bounds for all primitives
    for (const [id, entity] of parsed.entityMap) {
      if (!entity.visible) continue;

      const entityBox = new AABB();
      for (const prim of entity.primitives) {
        if (!prim.visible) continue;
        const localBox = new AABB();
        prim.getLocalBounds(localBox);

        if (localBox.isValid()) {
          const worldBox = localBox.transform(entity.transform.worldMatrix, new AABB());
          entityBox.expandToIncludeAABB(worldBox);

          if (prim instanceof TextLabel) {
            textNodes.push({ id, box: worldBox });
          } else {
            shapeNodes.push({ id, box: worldBox });
          }
        }
      }

      // 2. Check Out-of-Bounds violations
      if (entityBox.isValid()) {
        if (!viewportBox.intersects(entityBox)) {
          issues.push({
            type: 'OUT_OF_BOUNDS',
            severity: 'high',
            entityA: id,
            message: `Entity "${id}" is placed completely outside viewport (${width}x${height}).`,
            suggestedFix: `Reposition entity within [0, ${width}] and [0, ${height}].`
          });
        }
      }
    }

    // 3. Check Label-to-Label Overlaps
    for (let i = 0; i < textNodes.length; i++) {
      for (let j = i + 1; j < textNodes.length; j++) {
        const t1 = textNodes[i];
        const t2 = textNodes[j];

        if (t1.box.intersects(t2.box)) {
          const center1 = t1.box.center();
          const center2 = t2.box.center();
          const dy = center1.y - center2.y;

          issues.push({
            type: 'LABEL_OVERLAP',
            severity: 'high',
            entityA: t1.id,
            entityB: t2.id,
            message: `Text label "${t1.id}" collides with label "${t2.id}".`,
            suggestedFix:
              Math.abs(dy) < 5
                ? `Shift "${t1.id}" vertically away from "${t2.id}" by at least 25px.`
                : `Increase margin between "${t1.id}" and "${t2.id}".`
          });
        }
      }
    }

    return {
      isValid: issues.length === 0,
      issueCount: issues.length,
      issues
    };
  }
}
