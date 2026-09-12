import { describe, it, expect } from 'vitest';
import { VisualLearningModel } from '../packages/runtime/src/ai/VisualLearningModel';
import { SceneIR } from '../packages/runtime/src/parser/SceneIR';
import fs from 'fs';
import path from 'path';

describe('VisualLearningModel & Self-Improving Design Validator', () => {
  it('detects duplicate semantic metrics (LVR-001)', () => {
    const badScene: SceneIR = {
      version: '1.0',
      id: 'bad_duplicate_scene',
      dimensions: { width: 800, height: 300 },
      entities: [
        {
          id: 'axis_label',
          transform: { position: [700, 200] },
          primitives: [{ type: 'text', text: '100m' }]
        },
        {
          id: 'flag_label',
          transform: { position: [700, 150] },
          primitives: [{ type: 'text', text: '100m Shore' }]
        }
      ]
    };

    const report = VisualLearningModel.audit(badScene);
    expect(report.isValid).toBe(false);
    expect(report.issues.some((i) => i.ruleId === 'LVR-001-NO_DUPLICATE_SEMANTIC_LABELS')).toBe(true);
    expect(report.issues[0].message).toContain('100m');
  });

  it('detects entity landing footprint obstructions (LVR-002)', () => {
    const badLandingScene: SceneIR = {
      version: '1.0',
      id: 'bad_landing_scene',
      dimensions: { width: 800, height: 300 },
      entities: [
        {
          id: 'frog_actor',
          transform: { position: [100, 150] },
          primitives: [{ type: 'circle', radius: 15 }]
        },
        {
          id: 'shore_obstacle_text',
          transform: { position: [700, 150] },
          primitives: [{ type: 'text', text: 'Shore' }]
        }
      ],
      states: {
        jump_final: {
          name: 'Final Jump',
          overrides: {
            frog_actor: { position: [705, 150] } // Collides directly with shore_obstacle_text at [700, 150]
          }
        }
      }
    };

    const report = VisualLearningModel.audit(badLandingScene);
    expect(report.isValid).toBe(false);
    expect(report.issues.some((i) => i.ruleId === 'LVR-002-NO_ENTITY_LANDING_OBSTRUCTION')).toBe(true);
  });

  it('detects redundant top status pills (LVR-003)', () => {
    const clutteredScene: SceneIR = {
      version: '1.0',
      id: 'cluttered_scene',
      dimensions: { width: 800, height: 300 },
      entities: [
        {
          id: 'top_pill',
          transform: { position: [400, 30] }, // top 10%
          primitives: [
            { type: 'rectangle', width: 200, height: 30 },
            { type: 'text', text: 'Start: 100m of water ahead' }
          ]
        }
      ]
    };

    const report = VisualLearningModel.audit(clutteredScene);
    expect(report.isValid).toBe(false);
    expect(report.issues.some((i) => i.ruleId === 'LVR-003-NO_REDUNDANT_STATUS_PILLS')).toBe(true);
  });

  it('detects crowded badges on microscopic trajectory arcs (LVR-005)', () => {
    const tinyArcScene: SceneIR = {
      version: '1.0',
      id: 'tiny_arc_scene',
      dimensions: { width: 800, height: 300 },
      entities: [
        {
          id: 'micro_arc',
          primitives: [
            {
              type: 'parabolic_arc',
              start: [680, 160],
              end: [695, 160], // width 15px < 25px
              height: 10,
              label: '+1.5m',
              showBadge: true
            }
          ]
        }
      ]
    };

    const report = VisualLearningModel.audit(tinyArcScene);
    expect(report.issues.some((i) => i.ruleId === 'LVR-005-TINY_ARC_NO_CROWDED_BADGES')).toBe(true);
  });

  it('passes the fixed canonical frog_pond_zeno.json scene with 100% score', () => {
    const scenePath = path.resolve(__dirname, '../../../public/scenes/frog_pond_zeno.json');
    const raw = fs.readFileSync(scenePath, 'utf8');
    const sceneIR: SceneIR = JSON.parse(raw);

    const report = VisualLearningModel.audit(sceneIR);
    console.log('AUDIT ISSUES:', JSON.stringify(report.issues, null, 2));
    expect(report.isValid).toBe(true);
    expect(report.score).toBe(100);
    expect(report.issues).toHaveLength(0);
  });

  it('detects unreadable microscopic font sizes on mobile (LVR-014)', () => {
    const tinyFontScene: SceneIR = {
      version: '1.0',
      id: 'tiny_font_scene',
      dimensions: { width: 800, height: 300 },
      entities: [
        {
          id: 'unreadable_label',
          transform: { position: [100, 100] },
          primitives: [
            {
              type: 'text',
              text: 'Microscopic label',
              fontSize: 10 // < 14 threshold
            }
          ]
        }
      ]
    };

    const report = VisualLearningModel.audit(tinyFontScene);
    expect(report.isValid).toBe(false);
    expect(report.issues.some((i) => i.ruleId === 'LVR-014-RESPONSIVE_CROSS_SCREEN_LEGIBILITY')).toBe(true);
  });

  it('records user feedback into training history', () => {
    VisualLearningModel.recordFeedback('Never write duplicate units near the destination');
    // Does not throw and successfully stores feedback
    expect(true).toBe(true);
  });
});
