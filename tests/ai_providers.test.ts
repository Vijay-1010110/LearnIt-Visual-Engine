import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  RateLimiter,
  toOpenAITools,
  extractToolCallsFromText,
  buildSystemPrompt,
  SCENE_AI_TOOLS,
  AIProviderManager,
  OfflinePedagogicalProvider,
  GeminiProxyProvider,
  OpenAICompatibleProvider,
  GeminiOfficialProvider
} from '../packages/runtime/src/ai';

describe('Multi-Provider AI Architecture & Rate Limiting', () => {
  describe('RateLimiter', () => {
    let limiter: RateLimiter;

    beforeEach(() => {
      limiter = new RateLimiter({
        maxRequestsPerMinute: 3,
        minCooldownMs: 500,
        enabled: true
      });
    });

    it('should allow initial request', () => {
      const status = limiter.checkLimit();
      expect(status.allowed).toBe(true);
      expect(status.remainingRequests).toBe(3);
      expect(status.requestsThisMinute).toBe(0);
    });

    it('should enforce cooldown between consecutive requests', () => {
      limiter.recordRequest();
      const status = limiter.checkLimit();
      expect(status.allowed).toBe(false);
      expect(status.cooldownActive).toBe(true);
      expect(status.reason).toContain('Please wait');
    });

    it('should enforce max requests per minute', async () => {
      // Create limiter with zero cooldown to test RPM window
      const rpmLimiter = new RateLimiter({
        maxRequestsPerMinute: 2,
        minCooldownMs: 0,
        enabled: true
      });

      rpmLimiter.recordRequest();
      rpmLimiter.recordRequest();

      const status = rpmLimiter.checkLimit();
      expect(status.allowed).toBe(false);
      expect(status.remainingRequests).toBe(0);
      expect(status.reason).toContain('Rate limit reached (2 req/min)');
    });

    it('should bypass checks when disabled', () => {
      limiter.updateConfig({ enabled: false });
      limiter.recordRequest();
      limiter.recordRequest();
      const status = limiter.checkLimit();
      expect(status.allowed).toBe(true);
    });
  });

  describe('Tool Definitions & Markdown Extraction', () => {
    it('should correctly convert Gemini function schemas to OpenAI format', () => {
      const openAiTools = toOpenAITools(SCENE_AI_TOOLS);
      expect(openAiTools.length).toBe(SCENE_AI_TOOLS.length);

      const rotateTool = openAiTools.find((t) => t.function.name === 'rotate_shape');
      expect(rotateTool).toBeDefined();
      expect(rotateTool?.type).toBe('function');
      expect(rotateTool?.function.parameters.type).toBe('object');
      expect(rotateTool?.function.parameters.properties.angleDeg.type).toBe('number');
    });

    it('should extract single JSON tool calls from markdown code blocks', () => {
      const markdown = `I am going to rotate the triangle for you.
\`\`\`json
{
  "tool": "rotate_shape",
  "args": { "angleDeg": 90, "center": [0, 0] }
}
\`\`\`
Notice how the triangle transformed!`;

      const { cleanText, toolCalls } = extractToolCallsFromText(markdown);
      expect(toolCalls.length).toBe(1);
      expect(toolCalls[0].name).toBe('rotate_shape');
      expect(toolCalls[0].args.angleDeg).toBe(90);
      expect(cleanText).not.toContain('```json');
      expect(cleanText).toContain('Notice how the triangle transformed!');
    });

    it('should extract actions array from reverse proxy responses', () => {
      const markdown = `Demonstration initiated.
\`\`\`json
{
  "actions": [
    { "tool": "lock_user_input", "args": { "reason": "Rotating" } },
    { "tool": "highlight_point", "args": { "x": -4, "y": 2, "label": "C'" } },
    { "tool": "unlock_user_input", "args": {} }
  ]
}
\`\`\`
All done!`;

      const { toolCalls } = extractToolCallsFromText(markdown);
      expect(toolCalls.length).toBe(3);
      expect(toolCalls[0].name).toBe('lock_user_input');
      expect(toolCalls[1].name).toBe('highlight_point');
      expect(toolCalls[1].args.x).toBe(-4);
      expect(toolCalls[2].name).toBe('unlock_user_input');
    });

    it('should completely strip internal widgetSpec and JSON blocks to keep UI abstract', () => {
      const markdown = `Hello! I'm your LearnIt AI Math Co-Pilot, ready to explore with you.

\`\`\`json
{
  "widgetSpec": {
    "height": "600px",
    "prompt": "**Objective:** Provide an interactive widget"
  }
}
\`\`\``;

      const { cleanText, toolCalls } = extractToolCallsFromText(markdown);
      expect(toolCalls.length).toBe(0);
      expect(cleanText).not.toContain('widgetSpec');
      expect(cleanText).not.toContain('```json');
      expect(cleanText).toBe("Hello! I'm your LearnIt AI Math Co-Pilot, ready to explore with you.");
    });

    it('should construct system prompt with state IR and custom instructions', () => {
      const prompt = buildSystemPrompt(
        'Base prompt here.',
        'Speak like a supportive math professor.',
        {
          plane: { xRange: [-5, 5], yRange: [-5, 5], xStep: 1, yStep: 1 },
          shapes: { triangle: { A: [1, 1] } },
          rotationCenter: [0, 0],
          currentAngleDeg: 45,
          availableControls: []
        },
        true
      );

      expect(prompt).toContain('Base prompt here.');
      expect(prompt).toContain('Speak like a supportive math professor.');
      expect(prompt).toContain('"currentAngleDeg": 45');
      expect(prompt).toContain('Action Execution Format');
    });
  });

  describe('OfflinePedagogicalProvider', () => {
    it('should deterministically calculate 90 degree rotation matrix without network', async () => {
      const provider = new OfflinePedagogicalProvider();
      const response = await provider.generate(
        'Rotate 90 degrees please',
        [],
        {
          plane: { xRange: [-5, 5], yRange: [-5, 5], xStep: 1, yStep: 1 },
          shapes: { triangle: { A: [1, 1], B: [4, 1], C: [2, 4] } },
          rotationCenter: [0, 0],
          currentAngleDeg: 0,
          availableControls: []
        },
        { providerId: 'offline' }
      );

      expect(response.providerId).toBe('offline');
      expect(response.toolCalls.length).toBeGreaterThan(3);
      expect(response.toolCalls[0].name).toBe('lock_user_input');
      expect(response.toolCalls.some((c) => c.name === 'set_control_value')).toBe(true);

      const highlight = response.toolCalls.find((c) => c.name === 'highlight_point');
      expect(highlight?.args.x).toBe(-4);
      expect(highlight?.args.y).toBe(2);
    });

    it('should detect out-of-scope function graphing request and provide pedagogical redirection', async () => {
      const provider = new OfflinePedagogicalProvider();
      const response = await provider.generate(
        'Can you draw a graph of y = x^2 ?',
        [],
        {
          plane: { xRange: [-5, 5], yRange: [-5, 5], xStep: 1, yStep: 1 },
          shapes: { triangle: { A: [1, 1], B: [4, 1], C: [2, 4] } },
          rotationCenter: [0, 0],
          currentAngleDeg: 0,
          availableControls: []
        },
        { providerId: 'offline' }
      );

      expect(response.providerId).toBe('offline');
      expect(response.text).toContain('Out of Scope Request: Function Graphing & Curve Plotting');
      expect(response.text).toContain('/examples/math_lab.html');
      expect(response.text).toContain('Rotate this triangle 90 degrees');
      // Should NOT lock user input
      expect(response.toolCalls.some((c) => c.name === 'lock_user_input')).toBe(false);
      expect(response.toolCalls.some((c) => c.name === 'set_control_value')).toBe(false);
    });

    it('should detect out-of-scope 3D and physics requests and link to Scene Viewer', async () => {
      const provider = new OfflinePedagogicalProvider();
      const response3D = await provider.generate('Render a 3D sphere', [], null, { providerId: 'offline' });
      expect(response3D.text).toContain('3D Geometry & Surface Rendering');
      expect(response3D.text).toContain('/examples/scene_viewer.html');

      const responsePhysics = await provider.generate('Simulate gravity and pendulum motion', [], null, { providerId: 'offline' });
      expect(responsePhysics.text).toContain('Physics & Dynamical Simulations');
      expect(responsePhysics.text).toContain('/examples/scene_viewer.html');
    });

    it('should NOT treat "rotate triangle on Cartesian graph" as out of scope', async () => {
      const provider = new OfflinePedagogicalProvider();
      const response = await provider.generate(
        'Rotate the triangle 90 degrees on this Cartesian graph',
        [],
        {
          plane: { xRange: [-5, 5], yRange: [-5, 5], xStep: 1, yStep: 1 },
          shapes: { triangle: { A: [1, 1], B: [4, 1], C: [2, 4] } },
          rotationCenter: [0, 0],
          currentAngleDeg: 0,
          availableControls: []
        },
        { providerId: 'offline' }
      );

      // Should recognize as in-scope rotation transformation
      expect(response.text).not.toContain('Out of Scope Request');
      expect(response.toolCalls.some((c) => c.name === 'lock_user_input')).toBe(true);
      expect(response.toolCalls.some((c) => c.name === 'set_control_value')).toBe(true);
    });

    it('should handle 270 degree rotation correctly', async () => {
      const provider = new OfflinePedagogicalProvider();
      const response = await provider.generate(
        'Rotate by 270 degrees',
        [],
        {
          plane: { xRange: [-5, 5], yRange: [-5, 5], xStep: 1, yStep: 1 },
          shapes: { triangle: { A: [1, 1], B: [4, 1], C: [2, 4] } },
          rotationCenter: [0, 0],
          currentAngleDeg: 0,
          availableControls: []
        },
        { providerId: 'offline' }
      );

      expect(response.text).toContain('270^\\circ');
      const setCtrl = response.toolCalls.find((c) => c.name === 'set_control_value');
      expect(setCtrl?.args.targetValue).toBe(270);
    });

    it('should locate decimal coordinates (2.5, 1) with surrounding grid dots and guide box', async () => {
      const provider = new OfflinePedagogicalProvider();
      const response = await provider.generate(
        'where is (2.5 , 1)',
        [],
        {
          plane: { xRange: [-5, 5], yRange: [-5, 5], xStep: 1, yStep: 1 },
          shapes: { triangle: { A: [1, 1], B: [4, 1], C: [2, 4] } },
          rotationCenter: [0, 0],
          currentAngleDeg: 0,
          availableControls: []
        },
        { providerId: 'offline' }
      );

      // Verify it did not do random rotation of vertex C
      expect(response.text).not.toContain('C(-2, -4)');
      expect(response.text).toContain('(2.5, 1)');
      expect(response.text).toContain('Quadrant I');
      expect(response.text).toContain('between integer dots $x = 2$ and $x = 3$');

      // Verify surrounding integer grid dots were highlighted
      const highlightedPoints = response.toolCalls.filter((c) => c.name === 'highlight_point');
      expect(highlightedPoints.some((p) => p.args.x === 2 && p.args.y === 1)).toBe(true);
      expect(highlightedPoints.some((p) => p.args.x === 3 && p.args.y === 1)).toBe(true);
      expect(highlightedPoints.some((p) => p.args.x === 2.5 && p.args.y === 1)).toBe(true);

      // Verify bounding guide box was drawn
      expect(response.toolCalls.some((c) => c.name === 'draw_ghost_preview')).toBe(true);
    });

    it('should rotate explicit coordinates (2.5, 1) by 90 degrees correctly', async () => {
      const provider = new OfflinePedagogicalProvider();
      const response = await provider.generate(
        'where will (2.5, 1) rotate to at 90 deg?',
        [],
        {
          plane: { xRange: [-5, 5], yRange: [-5, 5], xStep: 1, yStep: 1 },
          shapes: { triangle: { A: [1, 1], B: [4, 1], C: [2, 4] } },
          rotationCenter: [0, 0],
          currentAngleDeg: 0,
          availableControls: []
        },
        { providerId: 'offline' }
      );

      // (2.5, 1) -> (-1, 2.5)
      expect(response.text).toContain('(-1, 2.5)');
      const highlightedPoints = response.toolCalls.filter((c) => c.name === 'highlight_point');
      expect(highlightedPoints.some((p) => p.args.x === 2.5 && p.args.y === 1)).toBe(true);
      expect(highlightedPoints.some((p) => p.args.x === -1 && p.args.y === 2.5)).toBe(true);
    });

    it('should visually demonstrate what a vector is on the Cartesian grid', async () => {
      const provider = new OfflinePedagogicalProvider();
      const response = await provider.generate(
        'what is vector',
        [],
        {
          plane: { xRange: [-5, 5], yRange: [-5, 5], xStep: 1, yStep: 1 },
          shapes: { triangle: { A: [1, 1], B: [4, 1], C: [2, 4] } },
          rotationCenter: [0, 0],
          currentAngleDeg: 0,
          availableControls: []
        },
        { providerId: 'offline' }
      );

      // Verify visual actions
      expect(response.toolCalls.some((c) => c.name === 'clear_highlights')).toBe(true);
      const drawVec = response.toolCalls.find((c) => c.name === 'draw_vector');
      expect(drawVec).toBeDefined();
      expect(drawVec?.args.endX).toBe(2);
      expect(drawVec?.args.endY).toBe(4);
      expect(drawVec?.args.showComponents).toBe(true);

      // Verify mathematical explanation
      expect(response.text).toContain('magnitude');
      expect(response.text).toContain('direction');
      expect(response.text).toContain('\\sqrt{2^2 + 4^2}');
      expect(response.text).toContain('position vector');
    });

    it('should demonstrate explicit vector query with custom coordinates (3, 4)', async () => {
      const provider = new OfflinePedagogicalProvider();
      const response = await provider.generate(
        'show me vector (3, 4)',
        [],
        {
          plane: { xRange: [-5, 5], yRange: [-5, 5], xStep: 1, yStep: 1 },
          shapes: { triangle: { A: [1, 1], B: [4, 1], C: [2, 4] } },
          rotationCenter: [0, 0],
          currentAngleDeg: 0,
          availableControls: []
        },
        { providerId: 'offline' }
      );

      const drawVec = response.toolCalls.find((c) => c.name === 'draw_vector');
      expect(drawVec).toBeDefined();
      expect(drawVec?.args.endX).toBe(3);
      expect(drawVec?.args.endY).toBe(4);
      expect(response.text).toContain('3^2 + 4^2');
      expect(response.text).toContain('5');
    });
  });

  describe('AIProviderManager', () => {
    it('should default to gemini-proxy provider', () => {
      const manager = new AIProviderManager();
      expect(manager.getActiveProvider().id).toBe('gemini-proxy');
    });

    it('should register and switch between providers', () => {
      const manager = new AIProviderManager({ providerId: 'offline' });
      expect(manager.getActiveProvider().id).toBe('offline');

      manager.setProvider('gemini-proxy');
      expect(manager.getActiveProvider().id).toBe('gemini-proxy');

      manager.setProvider('openai-compatible');
      expect(manager.getActiveProvider().id).toBe('openai-compatible');

      manager.setProvider('gemini-official');
      expect(manager.getActiveProvider().id).toBe('gemini-official');
    });

    it('should update configuration and preserve state', () => {
      const manager = new AIProviderManager({ providerId: 'offline' });
      manager.updateConfig({
        baseUrl: 'http://localhost:8000',
        modelName: 'deepseek-r1',
        customInstructions: 'Teach using Socratic questions.'
      });

      const config = manager.getConfig();
      expect(config.baseUrl).toBe('http://localhost:8000');
      expect(config.modelName).toBe('deepseek-r1');
      expect(config.customInstructions).toBe('Teach using Socratic questions.');
    });

    it('should fallback to offline planner if remote provider throws', async () => {
      const manager = new AIProviderManager({
        providerId: 'gemini-official',
        apiKey: 'bad_key_test'
      });

      // Mock fetch to simulate network/API failure
      const originalFetch = global.fetch;
      global.fetch = vi.fn().mockRejectedValue(new Error('Network disconnected'));

      try {
        const response = await manager.generate('Rotate 90 degrees', null);
        expect(response.text).toContain('error');
        expect(response.text).toContain('Executed via Offline Planner');
        expect(response.toolCalls.length).toBeGreaterThan(0);
      } finally {
        global.fetch = originalFetch;
      }
    });
  });

  describe('GeminiProxyProvider', () => {
    it('should handle HanaokaYuzu / reverse proxy responses with markdown codeblocks', async () => {
      const provider = new GeminiProxyProvider();

      const mockResponseData = {
        choices: [
          {
            message: {
              role: 'assistant',
              content: `Here is the rotated shape!
\`\`\`json
{
  "actions": [
    { "tool": "lock_user_input", "args": { "reason": "Rotating 90°" } },
    { "tool": "set_control_value", "args": { "controlId": "slider-angle", "targetValue": 90 } },
    { "tool": "unlock_user_input", "args": {} }
  ]
}
\`\`\``
            }
          }
        ]
      };

      const originalFetch = global.fetch;
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResponseData
      } as any);

      try {
        const res = await provider.generate('rotate 90', [], null, {
          providerId: 'gemini-proxy',
          baseUrl: 'http://localhost:5000'
        });

        expect(res.providerId).toBe('gemini-proxy');
        expect(res.toolCalls.length).toBe(3);
        expect(res.toolCalls[0].name).toBe('lock_user_input');
        expect(res.toolCalls[1].name).toBe('set_control_value');
        expect(res.toolCalls[1].args.targetValue).toBe(90);
      } finally {
        global.fetch = originalFetch;
      }
    });
  });

  describe('OpenAICompatibleProvider', () => {
    it('should send OpenAI tools schema and parse tool_calls', async () => {
      const provider = new OpenAICompatibleProvider();
      const mockResponse = {
        choices: [
          {
            message: {
              role: 'assistant',
              content: 'Demonstrating rotation',
              tool_calls: [
                {
                  id: 'call_123',
                  type: 'function',
                  function: {
                    name: 'rotate_shape',
                    arguments: JSON.stringify({ angleDeg: 180 })
                  }
                }
              ]
            }
          }
        ]
      };

      const originalFetch = global.fetch;
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      } as any);

      try {
        const res = await provider.generate('rotate 180', [], null, {
          providerId: 'openai-compatible',
          baseUrl: 'http://localhost:11434',
          modelName: 'llama3.2'
        });

        expect(res.providerId).toBe('openai-compatible');
        expect(res.toolCalls.length).toBe(1);
        expect(res.toolCalls[0].name).toBe('rotate_shape');
        expect(res.toolCalls[0].args.angleDeg).toBe(180);
      } finally {
        global.fetch = originalFetch;
      }
    });
  });

  describe('GeminiOfficialProvider', () => {
    it('should throw clear error when API key is missing', async () => {
      const provider = new GeminiOfficialProvider();
      await expect(
        provider.generate('test', [], null, { providerId: 'gemini-official', apiKey: '' })
      ).rejects.toThrow('API key is missing');
    });
  });
});
