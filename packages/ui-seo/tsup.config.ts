import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'components/JsonLd': 'src/components/JsonLd.tsx',
    'components/BreadcrumbJsonLd': 'src/components/BreadcrumbJsonLd.tsx',
    'components/OrganizationJsonLd': 'src/components/OrganizationJsonLd.tsx',
    'components/WebSiteJsonLd': 'src/components/WebSiteJsonLd.tsx',
    'components/ProductJsonLd': 'src/components/ProductJsonLd.tsx',
    'components/ArticleJsonLd': 'src/components/ArticleJsonLd.tsx',
    'components/FAQPageJsonLd': 'src/components/FAQPageJsonLd.tsx',
  },
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  external: [
    'react',
    'react-dom',
    'next',
  ],
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
});
