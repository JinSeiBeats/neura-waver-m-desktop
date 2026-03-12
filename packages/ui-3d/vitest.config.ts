import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'happy-dom',
    include: ['src/**/__tests__/**/*.test.{ts,tsx}'],
    exclude: ['**/node_modules/**', '**/dist/**'],
    setupFiles: ['./src/__tests__/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/__tests__/**',
        'src/**/index.ts',
        'src/**/*.d.ts',
        'src/**/*.stories.tsx',
      ],
      thresholds: {
        statements: 80,
        branches: 75,
        functions: 80,
        lines: 80,
      },
    },
    testTimeout: 10000,
    // Use forks pool for better memory isolation
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: true,
        isolate: true,
        execArgv: ['--max-old-space-size=6144', '--expose-gc'],
      },
    },
    // Cleanup after each test file to prevent memory leaks
    teardownTimeout: 10000,
    // Run tests sequentially to reduce memory pressure
    sequence: {
      shuffle: false,
    },
    // Module interop settings
    deps: {
      interopDefault: true,
    },
    // Retry on segfaults/crashes
    retry: 1,
    // Basic reporter to reduce memory
    reporters: ['default'],
    // Disable watch to reduce memory
    watch: false,
  },
});
