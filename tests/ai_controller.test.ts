import { describe, it, expect } from 'vitest';
import {
  SCENE_AI_TOOLS,
  SceneAIController,
  CoordinatePlane,
  Entity
} from '../packages/runtime/src';

describe('SceneAIController & Tools Protocol', () => {
  it('should declare valid Gemini function declarations for all visual actions', () => {
    const toolNames = SCENE_AI_TOOLS.map((t) => t.name);
    expect(toolNames).toContain('lock_user_input');
    expect(toolNames).toContain('unlock_user_input');
    expect(toolNames).toContain('highlight_point');
    expect(toolNames).toContain('highlight_control');
    expect(toolNames).toContain('set_control_value');
    expect(toolNames).toContain('rotate_shape');
    expect(toolNames).toContain('draw_ghost_preview');
    expect(toolNames).toContain('clear_highlights');

    for (const tool of SCENE_AI_TOOLS) {
      expect(tool.name).toBeDefined();
      expect(tool.description).toBeDefined();
      expect(tool.parameters).toBeDefined();
      expect(tool.parameters.type).toBe('OBJECT');
    }
  });

  it('should snap screen clicks to nearest discrete grid lattice point', () => {
    const plane = new CoordinatePlane({
      origin: [500, 350],
      unitSize: 50,
      xRange: [-5, 5],
      yRange: [-5, 5],
      xStep: 1,
      yStep: 1,
      gridStyle: 'dots'
    });

    expect(plane.gridStyle).toBe('dots');

    // Mathematical point (2, 3) is at:
    // screenX = 500 + 2 * 50 = 600
    // screenY = 350 - 3 * 50 = 200
    // Click nearby at (605, 203)
    const snapped = plane.getNearestGridPoint(605, 203, 25);
    expect(snapped).not.toBeNull();
    expect(snapped?.x).toBe(2);
    expect(snapped?.y).toBe(3);
    expect(snapped?.screenX).toBe(600);
    expect(snapped?.screenY).toBe(200);
    expect(snapped?.distance).toBeLessThan(10);

    // Click far away from any grid point (beyond threshold)
    const farSnapped = plane.getNearestGridPoint(625, 225, 10);
    expect(farSnapped).toBeNull();
  });

  it('should manage user input lock state and fire callbacks', () => {
    const mockScene = { scene: { root: new Entity('Root') } } as any;
    const plane = new CoordinatePlane({ origin: [400, 300], unitSize: 50 });

    let lockedState = false;
    let lockReason = '';

    const controller = new SceneAIController({
      scene: mockScene,
      coordinatePlane: plane,
      onLockStateChange: (locked, reason) => {
        lockedState = locked;
        lockReason = reason || '';
      }
    });

    expect(controller.isUserInputLocked).toBe(false);

    controller.lockUserInput('AI is demonstrating rotation');
    expect(controller.isUserInputLocked).toBe(true);
    expect(lockedState).toBe(true);
    expect(lockReason).toBe('AI is demonstrating rotation');

    controller.unlockUserInput();
    expect(controller.isUserInputLocked).toBe(false);
    expect(lockedState).toBe(false);
  });

  it('should plan appropriate visual actions and mathematical explanations for 90 degree rotation', () => {
    const mockScene = { scene: { root: new Entity('Root') } } as any;
    const plane = new CoordinatePlane({ origin: [400, 300], unitSize: 50 });

    const controller = new SceneAIController({
      scene: mockScene,
      coordinatePlane: plane,
      getState: () => ({
        plane: { xRange: [-5, 5], yRange: [-5, 5], xStep: 1, yStep: 1 },
        shapes: {
          triangle: { A: [1, 1], B: [4, 1], C: [2, 4] }
        },
        rotationCenter: [0, 0],
        currentAngleDeg: 0,
        availableControls: [
          { id: 'slider-angle', type: 'slider', label: 'Rotation Angle', currentValue: 0 }
        ]
      })
    });

    const response = controller.fallbackPedagogicalPlanner('Can you rotate this triangle 90 degrees?', controller['options'].getState?.() || null);

    expect(response.text).toContain('90');
    expect(response.text).toContain('C(2, 4)');
    expect(response.text).toContain('C\'(-4, 2)');

    const toolNames = response.toolCalls.map((c) => c.name);
    expect(toolNames[0]).toBe('lock_user_input');
    expect(toolNames).toContain('highlight_point');
    expect(toolNames).toContain('draw_ghost_preview');
    expect(toolNames).toContain('set_control_value');
    expect(toolNames[toolNames.length - 1]).toBe('unlock_user_input');

    const setSliderCall = response.toolCalls.find((c) => c.name === 'set_control_value');
    expect(setSliderCall?.args.controlId).toBe('slider-angle');
    expect(setSliderCall?.args.targetValue).toBe(90);

    const highlightPointCall = response.toolCalls.find((c) => c.name === 'highlight_point');
    expect(highlightPointCall?.args.x).toBe(-4);
    expect(highlightPointCall?.args.y).toBe(2);
  });
});
