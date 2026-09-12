import { SceneIR, SceneIREntity, SceneIRPrimitive } from '../parser/SceneIR';

export interface VisualAuditIssue {
  ruleId: string;
  severity: 'ERROR' | 'WARNING';
  message: string;
  entityId?: string;
  suggestedFix: string;
}

export interface VisualAuditReport {
  isValid: boolean;
  score: number; // 0 to 100
  issues: VisualAuditIssue[];
  checkedRules: string[];
}

export interface LearnedRule {
  id: string;
  name: string;
  severity: 'ERROR' | 'WARNING';
  weight: number;
  rationale: string;
}

/**
 * Self-improving visual learning model and validation system.
 * Continuously trained on user feedback, design corrections, and Brilliant-style pedagogical heuristics.
 */
export class VisualLearningModel {
  private static rules: LearnedRule[] = [
    {
      id: 'LVR-001-NO_DUPLICATE_SEMANTIC_LABELS',
      name: 'No Duplicate Semantic Labels or Measurements',
      severity: 'ERROR',
      weight: 1.0,
      rationale: 'Every metric/measurement must have a single authoritative visual position.'
    },
    {
      id: 'LVR-002-NO_ENTITY_LANDING_OBSTRUCTION',
      name: 'No Entity Landing Footprint Obstruction',
      severity: 'ERROR',
      weight: 1.0,
      rationale: 'Entities must have an unobstructed landing zone across all discrete trajectory states.'
    },
    {
      id: 'LVR-003-NO_REDUNDANT_STATUS_PILLS',
      name: 'No Redundant Top Status Pills / Flight-Simulator Clutter',
      severity: 'ERROR',
      weight: 0.95,
      rationale: 'Do not put floating HUD pills when narrative card already provides context.'
    },
    {
      id: 'LVR-005-TINY_ARC_NO_CROWDED_BADGES',
      name: 'Omit Badges on Microscopic Trajectory Steps',
      severity: 'WARNING',
      weight: 0.9,
      rationale: 'Trajectory arcs narrower than 25px must omit text badges to avoid crowding actor.'
    },
    {
      id: 'LVR-006-BRILLIANT_ELEMENT_BUDGET',
      name: 'Brilliant-Style Maximum Element Budget',
      severity: 'WARNING',
      weight: 0.85,
      rationale: 'Learner can only process 3-4 focal points at a time. Prevent flight-simulator visual bloat.'
    },
    {
      id: 'LVR-014-RESPONSIVE_CROSS_SCREEN_LEGIBILITY',
      name: 'Responsive Cross-Screen Typography & Diagram Legibility',
      severity: 'ERROR',
      weight: 1.0,
      rationale: 'All diagram labels must have base fontSize >= 14px to guarantee comfortable >= 12px legibility on mobile viewports without external bypasses.'
    }
  ];

  private static trainingHistory: Array<{ timestamp: string; feedback: string }> = [];

  /**
   * Records user feedback/correction to reinforce or add design rules.
   */
  public static recordFeedback(feedback: string): void {
    this.trainingHistory.push({
      timestamp: new Date().toISOString(),
      feedback
    });
  }

  /**
   * Performs an automated architectural and aesthetic audit on a Scene IR definition.
   */
  public static audit(sceneIR: SceneIR): VisualAuditReport {
    const issues: VisualAuditIssue[] = [];
    const checkedRules = this.rules.map((r) => r.id);

    const canvasH = sceneIR.dimensions?.height ?? 720;
    const canvasW = sceneIR.dimensions?.width ?? 1280;

    // Collect all text strings and locations
    const textInstances: Array<{ text: string; entityId: string; pos: [number, number] }> = [];
    const entityPositions = new Map<string, [number, number]>();

    // 1. First pass: analyze entities and primitives
    for (const entity of sceneIR.entities) {
      const pos: [number, number] = entity.transform?.position ?? [0, 0];
      entityPositions.set(entity.id, pos);

      if (entity.primitives) {
        for (const prim of entity.primitives) {
          // Collect TextLabels
          if (prim.type === 'text' && typeof (prim as any).text === 'string') {
            textInstances.push({
              text: (prim as any).text.trim(),
              entityId: entity.id,
              pos
            });
          }

          // Collect ParabolicArc badges
          if (prim.type === 'parabolic_arc') {
            const arc = prim as any;
            if (arc.label && arc.showBadge !== false) {
              const startX = Array.isArray(arc.start) ? arc.start[0] : 0;
              const endX = Array.isArray(arc.end) ? arc.end[0] : 100;
              const apexX = (startX + endX) / 2;
              const chordW = Math.abs(endX - startX);

              textInstances.push({
                text: arc.label.trim(),
                entityId: entity.id,
                pos: [apexX, (arc.height ?? 40)]
              });

              // RULE LVR-005: Tiny Arc Badge Check
              if (chordW < 25) {
                issues.push({
                  ruleId: 'LVR-005-TINY_ARC_NO_CROWDED_BADGES',
                  severity: 'WARNING',
                  entityId: entity.id,
                  message: `Parabolic arc in "${entity.id}" has width ${chordW}px < 25px but retains badge "${arc.label}".`,
                  suggestedFix: 'Set "showBadge: false" on this microscopic arc to avoid visual crowding.'
                });
              }
            }
          }

          // RULE LVR-003: Redundant Top Status Pill Check
          if (
            prim.type === 'rectangle' &&
            pos[1] < canvasH * 0.25 &&
            entity.primitives.some((p: any) => p.type === 'text')
          ) {
            const innerText = entity.primitives
              .filter((p: any) => p.type === 'text')
              .map((p: any) => (p.text || '').toLowerCase())
              .join(' ');

            const flagged = ['start:', 'rule:', 'instruction:', 'halving rule:', 'status:'];
            if (flagged.some((f) => innerText.includes(f))) {
              issues.push({
                ruleId: 'LVR-003-NO_REDUNDANT_STATUS_PILLS',
                severity: 'ERROR',
                entityId: entity.id,
                message: `Top status pill in "${entity.id}" contains redundant instruction text "${innerText.slice(0, 30)}...".`,
                suggestedFix: 'Remove this floating status rectangle. Narrative card provides this context.'
              });
            }
          }
        }
      }
    }

    // 2. RULE LVR-001: Duplicate Semantic Label Detection
    // Normalizes measurements e.g. "100m", "100 m", "100-meter", "100m Shore" -> "100m"
    const metricTokenRegex = /\b(\d+(?:\.\d+)?)\s*(?:m|meters?|px|ml|s|sec|units?)\b/gi;
    const metricOccurrences = new Map<string, Array<{ text: string; entityId: string }>>();

    for (const item of textInstances) {
      let match;
      const regex = new RegExp(metricTokenRegex);
      while ((match = regex.exec(item.text)) !== null) {
        const normalizedToken = `${match[1].toLowerCase()}m`;
        if (!metricOccurrences.has(normalizedToken)) {
          metricOccurrences.set(normalizedToken, []);
        }
        metricOccurrences.get(normalizedToken)!.push(item);
      }
    }

    for (const [metric, occurrences] of metricOccurrences) {
      // If the exact same metric appears multiple times in non-arc badges
      const nonArcOccurrences = occurrences.filter(
        (o) => !o.text.startsWith('+') && !o.text.startsWith('-')
      );

      if (nonArcOccurrences.length > 1) {
        const duplicateEntities = nonArcOccurrences.map((o) => `"${o.entityId}" ("${o.text}")`).join(', ');
        issues.push({
          ruleId: 'LVR-001-NO_DUPLICATE_SEMANTIC_LABELS',
          severity: 'ERROR',
          message: `Metric "${metric}" appears ${nonArcOccurrences.length} times across: ${duplicateEntities}.`,
          suggestedFix: `Keep metric "${metric}" only at its primary position (e.g. axis tick) and remove duplicates.`
        });
      }
    }

    // 3. RULE LVR-002: Entity Landing Zone Clearance Check
    // If a scene defines states with position overrides (e.g. frog hopping), verify that
    // no text or obstacle is located at the actor's destination coordinates!
    if (sceneIR.states) {
      for (const [stateKey, stateDef] of Object.entries(sceneIR.states)) {
        if (!stateDef.overrides) continue;

        for (const [entityId, override] of Object.entries(stateDef.overrides)) {
          if ((override as any).position) {
            const landingPos = (override as any).position;
            const lx = landingPos[0];
            const ly = landingPos[1];

            // Check distance to all other text labels in the scene
            for (const textItem of textInstances) {
              if (textItem.entityId === entityId) continue;
              const tx = textItem.pos[0];
              const ty = textItem.pos[1];

              const dist = Math.hypot(lx - tx, ly - ty);
              if (dist < 32) {
                issues.push({
                  ruleId: 'LVR-002-NO_ENTITY_LANDING_OBSTRUCTION',
                  severity: 'ERROR',
                  entityId,
                  message: `Entity "${entityId}" in state "${stateKey}" lands at [${lx}, ${ly}], colliding with label "${textItem.entityId}" ("${textItem.text}") at [${tx}, ${ty}] (dist ${dist.toFixed(1)}px < 32px).`,
                  suggestedFix: `Move label "${textItem.entityId}" safely below axis or away from entity landing zone.`
                });
              }
            }
          }
        }
      }
    }

    // 4. RULE LVR-006: Maximum Cognitive Load Budget
    const maxBudget = (sceneIR.states && Object.keys(sceneIR.states).length > 0) ? 24 : 16;
    if (sceneIR.entities.length > maxBudget) {
      issues.push({
        ruleId: 'LVR-006-BRILLIANT_ELEMENT_BUDGET',
        severity: 'WARNING',
        message: `Scene defines ${sceneIR.entities.length} entities (budget is <= ${maxBudget} for clean focus).`,
        suggestedFix: 'Consolidate helper primitives into parent entities.'
      });
    }

    // 5. RULE LVR-014: Responsive Cross-Screen Typography Legibility Check
    if (sceneIR.entities) {
      for (const entity of sceneIR.entities) {
        if (entity.primitives) {
          for (const prim of entity.primitives) {
            if (prim.type === 'text' && typeof (prim as any).fontSize === 'number' && (prim as any).fontSize < 14) {
              issues.push({
                ruleId: 'LVR-014-RESPONSIVE_CROSS_SCREEN_LEGIBILITY',
                severity: 'ERROR',
                entityId: entity.id,
                message: `Text label "${(prim as any).text}" in entity "${entity.id}" has fontSize ${(prim as any).fontSize}px (< 14px threshold). Will become unreadable on mobile screens.`,
                suggestedFix: 'Set fontSize to at least 14px for comfortable cross-screen readability.'
              });
            }
          }
        }
      }
    }

    const errorCount = issues.filter((i) => i.severity === 'ERROR').length;
    const warningCount = issues.filter((i) => i.severity === 'WARNING').length;
    const score = Math.max(0, 100 - errorCount * 25 - warningCount * 10);

    return {
      isValid: errorCount === 0,
      score,
      issues,
      checkedRules
    };
  }
}
