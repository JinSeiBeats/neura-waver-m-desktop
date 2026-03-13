import { defineConfig } from 'tsup';

export default defineConfig({
  entry: [
    'src/index.ts',
    'src/types.ts',
    'src/partnership-actions.ts',
    'src/bulk-actions.ts',
    'src/site-actions.ts',
    'src/outreach-actions.ts',
    'src/product-actions.ts',
    'src/network-actions.ts',
    'src/public-actions.ts',
  ],
  format: ['esm'],
  dts: {
    compilerOptions: {
      incremental: false,
    },
  },
  clean: true,
  target: 'node22',
  splitting: false,
});
