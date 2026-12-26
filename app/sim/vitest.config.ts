import { defineConfig } from 'vitest/config';

// Rules being tried out. Not part of the app or its tests: npx vitest run -c sim/vitest.config.ts
export default defineConfig({ test: { include: ['sim/*.sim.ts'], environment: 'node', testTimeout: 110_000 } });
