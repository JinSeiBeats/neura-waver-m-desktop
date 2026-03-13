import { defineConfig } from 'tsup';

export default defineConfig({
  entry: [
    'src/index.ts',
    'src/schema/index.ts',
    'src/schema/enums.ts',
    'src/schema/relations.ts',
    'src/queries/partnerships.ts',
    'src/queries/partner-sites.ts',
    'src/queries/affiliate-networks.ts',
    'src/queries/affiliate-products.ts',
    'src/queries/campaigns.ts',
    'src/queries/sales.ts',
    'src/queries/impact.ts',
    'src/queries/promotions.ts',
    'src/queries/campaign-templates.ts',
    'src/queries/performance-alerts.ts',
    'src/types.ts',
    'src/validators.ts',
  ],
  format: ['esm'],
  dts: true,
  clean: true,
  target: 'node22',
  splitting: false,
  external: ['drizzle-orm', 'zod'],
});
