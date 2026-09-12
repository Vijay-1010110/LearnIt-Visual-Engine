import readline from 'readline';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { SCENE_TEMPLATES } from './templates/index';
import { ConflictDetector } from './validator/ConflictDetector';
import { SceneIR } from '../../runtime/src/parser/SceneIR';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../');
const SCENES_DIR = path.resolve(ROOT_DIR, 'scenes');

// Ensure scenes directory exists
if (!fs.existsSync(SCENES_DIR)) {
  fs.mkdirSync(SCENES_DIR, { recursive: true });
}

// Tool Definitions
const TOOLS = [
  {
    name: 'visual_list_templates',
    description: 'Lists pedagogical template scaffolds available for AI scene creation (calculus, optics, vectors, mechanics).',
    inputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          description: 'Optional filter by category: calculus, linear_algebra, physics, geometry'
        }
      }
    }
  },
  {
    name: 'visual_create_scene',
    description: 'Creates or updates a declarative educational visual scene in the LearnItVisualEngine.',
    inputSchema: {
      type: 'object',
      required: ['scene_id', 'scene_ir'],
      properties: {
        scene_id: {
          type: 'string',
          description: 'Unique identifier for the scene (e.g. "pendulum_motion", "pythagorean_theorem")'
        },
        scene_ir: {
          type: 'object',
          description: 'The complete declarative Scene IR object specifying entities, primitives, transforms, and states.'
        }
      }
    }
  },
  {
    name: 'visual_validate_scene',
    description: 'Runs deterministic spatial conflict detection on a scene, auditing for label collisions, occlusion, and boundary violations.',
    inputSchema: {
      type: 'object',
      properties: {
        scene_id: {
          type: 'string',
          description: 'Identifier of an already created scene to validate.'
        },
        scene_ir: {
          type: 'object',
          description: 'Raw Scene IR object to validate directly before saving.'
        }
      }
    }
  },
  {
    name: 'visual_preview_scene',
    description: 'Generates a live preview link and inspection summary for an educational visual scene.',
    inputSchema: {
      type: 'object',
      required: ['scene_id'],
      properties: {
        scene_id: {
          type: 'string',
          description: 'The unique identifier of the scene to preview.'
        }
      }
    }
  },
  {
    name: 'visual_get_scene_controls',
    description: 'Inspects a visual scene and extracts all interactive buttons, state perspective chips, sliders, and controls available for AI spotlighting and co-pilot tutoring.',
    inputSchema: {
      type: 'object',
      properties: {
        scene_id: {
          type: 'string',
          description: 'The unique identifier of the scene (e.g. "frog_pond_zeno", "rate_of_change", "spring_oscillator").'
        },
        scene_ir: {
          type: 'object',
          description: 'Optional raw Scene IR object to inspect directly.'
        }
      }
    }
  },
  {
    name: 'visual_list_scenes',
    description: 'Lists all production educational scenes available in the LearnIt visual engine alongside their dimensions, entity count, and available interactive states.',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  }
];

// JSON-RPC Dispatcher
async function handleRequest(request: any): Promise<any> {
  const { id, method, params } = request;

  switch (method) {
    case 'initialize':
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: {
            name: 'learnit-visual-engine',
            version: '0.1.0'
          }
        }
      };

    case 'notifications/initialized':
      return null; // Notifications require no response

    case 'tools/list':
      return {
        jsonrpc: '2.0',
        id,
        result: { tools: TOOLS }
      };

    case 'tools/call': {
      const toolName = params?.name;
      const args = params?.arguments || {};

      switch (toolName) {
        case 'visual_list_templates': {
          const cat = args.category;
          const templates = Object.values(SCENE_TEMPLATES)
            .filter((t) => !cat || t.category === cat)
            .map((t) => ({
              id: t.id,
              name: t.name,
              category: t.category,
              description: t.description
            }));

          return {
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify({ templates }, null, 2)
                }
              ]
            }
          };
        }

        case 'visual_create_scene': {
          const sceneId = args.scene_id;
          const sceneIR = args.scene_ir as SceneIR;

          if (!sceneId || !sceneIR) {
            throw new Error('Missing required arguments: scene_id and scene_ir.');
          }

          // Run deterministic audit before writing
          const audit = ConflictDetector.audit(sceneIR);

          const filePath = path.join(SCENES_DIR, `${sceneId}.json`);
          fs.writeFileSync(filePath, JSON.stringify(sceneIR, null, 2), 'utf-8');

          const previewUrl = `http://localhost:3000/examples/scene_viewer.html?scene=${sceneId}`;

          return {
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify({
                    status: 'success',
                    scene_id: sceneId,
                    file_path: filePath,
                    preview_url: previewUrl,
                    validation: {
                      isValid: audit.isValid,
                      issueCount: audit.issueCount,
                      issues: audit.issues
                    },
                    message: audit.isValid
                      ? `Scene "${sceneId}" created successfully with zero visual conflicts!`
                      : `Scene "${sceneId}" created with ${audit.issueCount} warnings/conflicts. Review issues and adjust.`
                  }, null, 2)
                }
              ]
            }
          };
        }

        case 'visual_validate_scene': {
          let sceneIR: SceneIR;

          if (args.scene_ir) {
            sceneIR = args.scene_ir;
          } else if (args.scene_id) {
            const filePath = path.join(SCENES_DIR, `${args.scene_id}.json`);
            if (!fs.existsSync(filePath)) {
              throw new Error(`Scene "${args.scene_id}" not found at ${filePath}.`);
            }
            sceneIR = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
          } else {
            throw new Error('Either scene_id or scene_ir must be provided.');
          }

          const report = ConflictDetector.audit(sceneIR);

          return {
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(report, null, 2)
                }
              ]
            }
          };
        }

        case 'visual_preview_scene': {
          const sceneId = args.scene_id;
          const filePath = path.join(SCENES_DIR, `${sceneId}.json`);

          if (!fs.existsSync(filePath)) {
            throw new Error(`Scene "${sceneId}" does not exist. Create it first with visual_create_scene.`);
          }

          const sceneIR: SceneIR = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
          const previewUrl = `http://localhost:3000/examples/scene_viewer.html?scene=${sceneId}`;

          return {
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify({
                    scene_id: sceneId,
                    title: sceneIR.title,
                    description: sceneIR.description,
                    entity_count: sceneIR.entities?.length ?? 0,
                    states: Object.keys(sceneIR.states || {}),
                    preview_url: previewUrl
                  }, null, 2)
                }
              ]
            }
          };
        }

        case 'visual_get_scene_controls': {
          let sceneIR: SceneIR;
          if (args.scene_ir) {
            sceneIR = args.scene_ir;
          } else if (args.scene_id) {
            const filePath = path.join(SCENES_DIR, `${args.scene_id}.json`);
            if (!fs.existsSync(filePath)) {
              throw new Error(`Scene "${args.scene_id}" not found at ${filePath}.`);
            }
            sceneIR = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
          } else {
            throw new Error('Either scene_id or scene_ir must be provided.');
          }

          const controls: any[] = [];
          if (sceneIR.controls && Array.isArray(sceneIR.controls)) {
            controls.push(...sceneIR.controls);
          }
          if (sceneIR.states) {
            Object.entries(sceneIR.states).forEach(([stateKey, stateVal]) => {
              controls.push({
                id: `chip-${stateKey}`,
                type: 'chip',
                label: stateVal.name || stateKey,
                description: stateVal.description || `Switch view to perspective "${stateVal.name || stateKey}"`,
                targetState: stateKey
              });
            });
          }

          return {
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify({
                    scene_id: sceneIR.id,
                    title: sceneIR.title,
                    description: sceneIR.description,
                    interactive_controls: controls,
                    available_states: Object.keys(sceneIR.states || {}),
                    dimensions: sceneIR.dimensions
                  }, null, 2)
                }
              ]
            }
          };
        }

        case 'visual_list_scenes': {
          const files = fs.existsSync(SCENES_DIR)
            ? fs.readdirSync(SCENES_DIR).filter(f => f.endsWith('.json'))
            : [];
          const scenes = files.map(file => {
            try {
              const content = JSON.parse(fs.readFileSync(path.join(SCENES_DIR, file), 'utf-8'));
              return {
                id: content.id || path.basename(file, '.json'),
                title: content.title || file,
                description: content.description || '',
                entity_count: content.entities?.length || 0,
                states_count: Object.keys(content.states || {}).length,
                controls_count: content.controls?.length || 0
              };
            } catch {
              return null;
            }
          }).filter(Boolean);

          return {
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify({ total_scenes: scenes.length, scenes }, null, 2)
                }
              ]
            }
          };
        }

        default:
          throw new Error(`Unknown tool: ${toolName}`);
      }
    }

    default:
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Method not found: ${method}` }
      };
  }
}

// Start stdio reader
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false
});

rl.on('line', async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  try {
    const request = JSON.parse(trimmed);
    const response = await handleRequest(request);
    if (response) {
      process.stdout.write(JSON.stringify(response) + '\n');
    }
  } catch (err: any) {
    const errorResponse = {
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: err.message || 'Internal error' }
    };
    process.stdout.write(JSON.stringify(errorResponse) + '\n');
  }
});
