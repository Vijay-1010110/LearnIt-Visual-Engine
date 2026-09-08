import { describe, it, expect } from 'vitest';
import { SceneParser } from '../packages/runtime/src/parser/SceneParser';
import { SceneIR } from '../packages/runtime/src/parser/SceneIR';

describe('SceneParser (Declarative IR Deserializer)', () => {
  it('parses basic metadata, dimensions, and entities', () => {
    const ir: SceneIR = {
      version: '1.0',
      id: 'test_scene',
      title: 'Test Scene',
      dimensions: { width: 800, height: 600 },
      backgroundColor: '#112233',
      entities: [
        {
          id: 'box',
          name: 'BoxEntity',
          transform: { position: [100, 200], scale: 2 },
          primitives: [
            { type: 'rectangle', width: 50, height: 30, fill: '#ff0000' }
          ]
        },
        {
          id: 'dot',
          transform: { position: [150, 250] },
          primitives: [
            { type: 'circle', radius: 10, fill: '#00ff00' }
          ]
        }
      ]
    };

    const result = SceneParser.parse(ir);
    expect(result.scene.width).toBe(800);
    expect(result.scene.height).toBe(600);
    expect(result.scene.backgroundColor).toBe('#112233');
    expect(result.entityMap.size).toBe(2);

    const box = result.entityMap.get('box')!;
    expect(box).toBeDefined();
    expect(box.name).toBe('BoxEntity');
    expect(box.transform.position.x).toBe(100);
    expect(box.transform.position.y).toBe(200);
    expect(box.transform.scale.x).toBe(2);
    expect(box.primitives.length).toBe(1);
  });

  it('builds parent-child scene graph hierarchies correctly', () => {
    const ir: SceneIR = {
      version: '1.0',
      id: 'hierarchy_test',
      title: 'Hierarchy Test',
      entities: [
        {
          id: 'parent_entity',
          transform: { position: [100, 100] }
        },
        {
          id: 'child_entity',
          parent: 'parent_entity',
          transform: { position: [50, 50] }
        }
      ]
    };

    const result = SceneParser.parse(ir);
    const parent = result.entityMap.get('parent_entity')!;
    const child = result.entityMap.get('child_entity')!;

    expect(parent.children).toContain(child);
    expect(child.parent).toBe(parent);
    expect(result.scene.root.children).toContain(parent);
    expect(result.scene.root.children).not.toContain(child);
  });

  it('resolves declarative spatial relationships (above, rightOf)', () => {
    const ir: SceneIR = {
      version: '1.0',
      id: 'rel_test',
      title: 'Relationship Test',
      entities: [
        {
          id: 'anchor_rect',
          transform: { position: [200, 200] },
          primitives: [
            { type: 'rectangle', width: 100, height: 50, anchor: [0.5, 0.5] }
          ]
        },
        {
          id: 'label_above',
          transform: { position: [0, 0] },
          primitives: [
            { type: 'text', text: 'Label Above', fontSize: 16 }
          ]
        }
      ],
      relationships: [
        { type: 'above', source: 'label_above', target: 'anchor_rect', margin: 15 }
      ]
    };

    const result = SceneParser.parse(ir);
    const anchor = result.entityMap.get('anchor_rect')!;
    const label = result.entityMap.get('label_above')!;

    expect(label.transform.position.y).toBeLessThan(175);
    expect(label.transform.position.x).toBeCloseTo(anchor.transform.position.x, 1);
  });

  it('supports interactive state transitions', () => {
    const ir: SceneIR = {
      version: '1.0',
      id: 'state_test',
      title: 'State Test',
      entities: [
        {
          id: 'element_a',
          transform: { position: [0, 0] },
          opacity: 1
        }
      ],
      states: {
        highlighted: {
          name: 'Highlighted State',
          description: 'Element A shifted and faded',
          overrides: {
            element_a: {
              position: [100, 50],
              opacity: 0.4
            }
          }
        }
      }
    };

    const result = SceneParser.parse(ir);
    const elem = result.entityMap.get('element_a')!;
    expect(elem.transform.position.x).toBe(0);
    expect(elem.opacity).toBe(1);

    const success = result.applyState('highlighted');
    expect(success).toBe(true);
    expect(elem.transform.position.x).toBe(100);
    expect(elem.transform.position.y).toBe(50);
    expect(elem.opacity).toBe(0.4);

    const nonExistent = result.applyState('does_not_exist');
    expect(nonExistent).toBe(false);
  });
});
