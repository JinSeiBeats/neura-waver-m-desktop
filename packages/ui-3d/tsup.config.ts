import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'atoms/index': 'src/atoms/index.ts',
    'molecules/index': 'src/molecules/index.ts',
    'organisms/index': 'src/organisms/index.ts',
    'templates/index': 'src/templates/index.ts',
    'hooks/index': 'src/hooks/index.ts',
    'theme/index': 'src/theme/index.ts',
    'utils/index': 'src/utils/index.ts',
  },
  format: ['esm'],
  // DTS disabled temporarily - R3F JSX types issue (see packages/ui-3d/README.md)
  dts: false,
  sourcemap: true,
  clean: true,
  external: [
    'react',
    'react-dom',
    'three',
    '@react-three/fiber',
    '@react-three/drei',
  ],
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
});
