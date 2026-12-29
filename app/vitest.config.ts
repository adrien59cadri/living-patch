import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    // Library tests use in-memory storage without loading a DOM or React.
    projects: [
      { extends: true, test: {
        name: 'library', include: ['src/lib/**/*.test.ts'], environment: 'node',
        setupFiles: ['./src/test/storage.ts'],
      } },
      { extends: true, test: {
        name: 'ui', exclude: ['node_modules', 'e2e', 'src/lib/**/*.test.ts'], environment: 'jsdom',
        setupFiles: ['./src/test/storage.ts', './src/test/setup.ts'],
      } },
    ],
    // Some tests play months of games, which takes twice as long on a slow machine
    testTimeout: 30000,
    // One core stays idle otherwise, and the games need them all
    maxWorkers: '100%',
  },
});
