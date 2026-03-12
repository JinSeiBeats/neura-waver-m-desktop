import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    vitest: 'src/vitest/presets.ts',
    db: 'src/db/mock-db.ts',
    auth: 'src/auth/mock-auth.ts',
    react: 'src/react/render.tsx',
    helpers: 'src/helpers/index.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  external: [
    'vitest',
    'vitest/config',
    '@vitejs/plugin-react',
    '@testing-library/react',
    'react',
    'react-dom',
    'react/jsx-runtime',
    'drizzle-orm',
  ],
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
});
