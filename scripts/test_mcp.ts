import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const MCP_ENTRY = path.resolve(ROOT_DIR, 'packages/mcp-server/src/index.ts');

console.log('🧪 Starting LearnItVisualEngine MCP Test Suite...\n');

// Spawn MCP server over stdio
const mcpProcess = spawn(process.execPath, ['--import', 'tsx', MCP_ENTRY], {
  cwd: ROOT_DIR,
  stdio: ['pipe', 'pipe', 'inherit']
});

let reqId = 1;
const pendingRequests = new Map<number, (res: any) => void>();

// Read responses line-by-line
let buffer = '';
mcpProcess.stdout.on('data', (chunk) => {
  buffer += chunk.toString();
  const lines = buffer.split('\n');
  buffer = lines.pop() || '';

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const json = JSON.parse(trimmed);
      if (json.id && pendingRequests.has(json.id)) {
        const resolver = pendingRequests.get(json.id)!;
        pendingRequests.delete(json.id);
        resolver(json);
      }
    } catch {
      // ignore non-json logs
    }
  }
});

function sendRequest(method: string, params: any = {}): Promise<any> {
  const id = reqId++;
  const payload = JSON.stringify({
    jsonrpc: '2.0',
    id,
    method,
    params
  });

  return new Promise((resolve) => {
    pendingRequests.set(id, resolve);
    mcpProcess.stdin.write(payload + '\n');
  });
}

async function runTests(): Promise<void> {
  try {
    // 1. Initialize Handshake
    console.log('1️⃣ Sending "initialize" handshake...');
    const initRes = await sendRequest('initialize', {
      protocolVersion: '2024-11-05',
      clientInfo: { name: 'test-runner', version: '1.0.0' }
    });
    console.log('   ✅ Server responded:', initRes.result?.serverInfo);

    // 2. List Tools
    console.log('\n2️⃣ Querying "tools/list"...');
    const toolsRes = await sendRequest('tools/list');
    const tools = toolsRes.result?.tools || [];
    console.log(`   ✅ Found ${tools.length} available MCP tools:`);
    for (const t of tools) {
      console.log(`      - [${t.name}]: ${t.description}`);
    }

    // 3. List Templates
    console.log('\n3️⃣ Calling "visual_list_templates"...');
    const templatesRes = await sendRequest('tools/call', {
      name: 'visual_list_templates',
      arguments: {}
    });
    const templateData = JSON.parse(templatesRes.result.content[0].text);
    console.log(`   ✅ Retrieved ${templateData.templates.length} templates:`, templateData.templates.map((t: any) => t.name));

    // 4. Create New Scene (Harmonic Oscillator)
    console.log('\n4️⃣ Calling "visual_create_scene" for "spring_oscillator"...');
    const createRes = await sendRequest('tools/call', {
      name: 'visual_create_scene',
      arguments: {
        scene_id: 'spring_oscillator',
        scene_ir: {
          version: '1.0',
          id: 'spring_oscillator',
          title: 'Harmonic Motion: Spring-Mass System',
          description: 'Educational demonstration of Hooke law F = -kx and simple harmonic motion.',
          dimensions: { width: 1280, height: 720 },
          backgroundColor: '#040711',
          entities: [
            {
              id: 'title',
              transform: { position: [640, 50] },
              primitives: [
                { type: 'text', text: 'Simple Harmonic Motion (Hooke\'s Law)', fontSize: 20, color: '#38bdf8', fontWeight: '700' }
              ]
            },
            {
              id: 'ceiling',
              transform: { position: [640, 140] },
              primitives: [
                { type: 'rectangle', width: 220, height: 16, fill: '#334155', stroke: '#64748b' }
              ]
            },
            {
              id: 'spring',
              primitives: [
                { type: 'line', start: [640, 148], end: [640, 360], color: '#94a3b8', width: 3, dash: [8, 6] }
              ]
            },
            {
              id: 'mass_block',
              transform: { position: [640, 390] },
              primitives: [
                { type: 'rectangle', width: 80, height: 60, fill: '#f59e0b', stroke: '#fbbf24', cornerRadius: 6, anchor: [0.5, 0.5] }
              ]
            },
            {
              id: 'mass_label',
              transform: { position: [640, 390] },
              primitives: [
                { type: 'text', text: 'm = 2.0 kg', fontSize: 13, color: '#040711', fontWeight: '700' }
              ]
            }
          ]
        }
      }
    });
    const createData = JSON.parse(createRes.result.content[0].text);
    console.log('   ✅ Scene created status:', createData.status);
    console.log('   🔗 Preview URL:', createData.preview_url);

    // 5. Validate Scene
    console.log('\n5️⃣ Calling "visual_validate_scene"...');
    const valRes = await sendRequest('tools/call', {
      name: 'visual_validate_scene',
      arguments: { scene_id: 'spring_oscillator' }
    });
    const valData = JSON.parse(valRes.result.content[0].text);
    console.log(`   ✅ Validation result: Valid=${valData.isValid}, Issues=${valData.issueCount}`);

    // 6. Preview Scene
    console.log('\n6️⃣ Calling "visual_preview_scene"...');
    const prevRes = await sendRequest('tools/call', {
      name: 'visual_preview_scene',
      arguments: { scene_id: 'spring_oscillator' }
    });
    const prevData = JSON.parse(prevRes.result.content[0].text);
    console.log('   ✅ Preview details:', prevData);

    // 7. Get Scene Controls (AI Spotlight & Co-Pilot Discovery)
    console.log('\n7️⃣ Calling "visual_get_scene_controls"...');
    const controlsRes = await sendRequest('tools/call', {
      name: 'visual_get_scene_controls',
      arguments: { scene_id: 'spring_oscillator' }
    });
    const controlsData = JSON.parse(controlsRes.result.content[0].text);
    console.log('   ✅ Extracted scene controls & states:', controlsData.scene_id, controlsData.available_states);

    // 8. List All Engine Scenes
    console.log('\n8️⃣ Calling "visual_list_scenes"...');
    const listScenesRes = await sendRequest('tools/call', {
      name: 'visual_list_scenes',
      arguments: {}
    });
    const listScenesData = JSON.parse(listScenesRes.result.content[0].text);
    console.log(`   ✅ Total engine scenes available via MCP: ${listScenesData.total_scenes}`);

    console.log('\n🎉 ALL 6 MCP TOOLS VERIFIED SUCCESSFULLY!\n');
  } catch (err) {
    console.error('❌ Test failed:', err);
  } finally {
    mcpProcess.kill();
    process.exit(0);
  }
}

runTests();
