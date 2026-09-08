import { describe, it, expect } from 'vitest';
import { ConflictDetector } from '../packages/mcp-server/src/validator/ConflictDetector';
import { SceneIR } from '../packages/runtime/src/parser/SceneIR';

describe('ConflictDetector (Deterministic AI Scene Auditor)', () => {
  it('detects no issues in a clean, non-overlapping scene', () => {
    const ir: SceneIR = {
      version: '1.0',
      id: 'clean_scene',
      title: 'Clean Scene',
      dimensions: { width: 1000, height: 600 },
      entities: [
        {
          id: 'label1',
          transform: { position: [100, 100] },
          primitives: [{ type: 'text', text: 'Velocity Vector', fontSize: 16 }]
        },
        {
          id: 'label2',
          transform: { position: [400, 400] },
          primitives: [{ type: 'text', text: 'Acceleration Vector', fontSize: 16 }]
        }
      ]
    };

    const audit = ConflictDetector.audit(ir);
    expect(audit.isValid).toBe(true);
    expect(audit.issueCount).toBe(0);
    expect(audit.issues).toEqual([]);
  });

  it('detects label-to-label collision when texts overlap', () => {
    const ir: SceneIR = {
      version: '1.0',
      id: 'overlapping_labels',
      title: 'Overlapping Labels',
      dimensions: { width: 1000, height: 600 },
      entities: [
        {
          id: 'label_a',
          transform: { position: [200, 200] },
          primitives: [{ type: 'text', text: 'Overlapping Label Alpha', fontSize: 20 }]
        },
        {
          id: 'label_b',
          transform: { position: [210, 205] }, // almost identical location!
          primitives: [{ type: 'text', text: 'Overlapping Label Beta', fontSize: 20 }]
        }
      ]
    };

    const audit = ConflictDetector.audit(ir);
    expect(audit.isValid).toBe(false);
    expect(audit.issueCount).toBeGreaterThan(0);
    const labelOverlap = audit.issues.find(i => i.type === 'LABEL_OVERLAP');
    expect(labelOverlap).toBeDefined();
    expect(labelOverlap?.severity).toBe('high');
  });

  it('detects out-of-bounds violations when entities exceed canvas boundaries', () => {
    const ir: SceneIR = {
      version: '1.0',
      id: 'oob_scene',
      title: 'OOB Scene',
      dimensions: { width: 800, height: 600 },
      entities: [
        {
          id: 'offscreen_box',
          transform: { position: [900, 700] }, // outside 800x600 canvas!
          primitives: [{ type: 'rectangle', width: 100, height: 100 }]
        }
      ]
    };

    const audit = ConflictDetector.audit(ir);
    const oobIssue = audit.issues.find(i => i.type === 'OUT_OF_BOUNDS');
    expect(oobIssue).toBeDefined();
    expect(oobIssue?.entityA).toBe('offscreen_box');
  });
});
