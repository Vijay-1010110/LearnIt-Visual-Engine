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
    lib: {
      entry: resolve(__dirname, 'packages/runtime/src/index.ts'),
      name: 'LearnIt',
      fileName: (format) => (format === 'umd' ? 'learnit.umd.cjs' : `learnit.${format}.js`),
      formats: ['es', 'umd']
    },
    outDir: 'dist',
    emptyOutDir: false,
    rollupOptions: {
      output: {
        exports: 'named'
      }
    }
  }
});
