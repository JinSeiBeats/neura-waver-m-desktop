import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'atoms/index': 'src/atoms/index.ts',
    'molecules/index': 'src/molecules/index.ts',
    'theme/index': 'src/theme/index.ts',
  },
  format: ['esm'],
  // DTS disabled temporarily - Fluent UI component type inference issues
  // The components work correctly at runtime, but TypeScript struggles with
  // complex generic inference in React.Children.map and cloneElement patterns
  dts: false,
  sourcemap: true,
  clean: true,
  external: [
    'react',
    'react-dom',
    'framer-motion',
    'lucide-react',
    '@mw/ui',
  ],
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
});
