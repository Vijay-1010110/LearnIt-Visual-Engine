import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig({
  resolve: {
    alias: {
      '@learnit/runtime': resolve(__dirname, './packages/runtime/src/index.ts'),
      '@learnit/runtime/': resolve(__dirname, './packages/runtime/src') + '/'
    }
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        examples: resolve(__dirname, 'examples/index.html'),
        pressure_waves: resolve(__dirname, 'examples/pressure_waves.html'),
        water_waves: resolve(__dirname, 'examples/water_waves.html'),
        math_lab: resolve(__dirname, 'examples/math_lab.html'),
        ml_lab: resolve(__dirname, 'examples/ml_lab.html'),
        scene_viewer: resolve(__dirname, 'examples/scene_viewer.html'),
        ai_copilot_lab: resolve(__dirname, 'examples/ai_copilot_lab.html'),
        integration_demo: resolve(__dirname, 'examples/integration_demo.html'),
        dummy_lms: resolve(__dirname, 'dummy_lms_website/index.html')
      }
    }
  },
  server: {
    port: 3000
  }
});
