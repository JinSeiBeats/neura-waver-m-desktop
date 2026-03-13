import { defineConfig } from 'tsup';

export default defineConfig({
  entry: [
    'src/index.ts',
    'src/job-queue.ts',
    'src/worktree-manager.ts',
    'src/claude-runner.ts',
    'src/webhook-reporter.ts',
    'src/health.ts',
    'src/logger.ts',
  ],
  format: ['esm'],
  dts: true,
  clean: true,
  target: 'node22',
  splitting: false,
});
