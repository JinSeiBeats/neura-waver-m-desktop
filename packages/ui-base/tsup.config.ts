import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'lib/utils': 'src/lib/utils.ts',
    'components/Button': 'src/components/Button.tsx',
    'components/Badge': 'src/components/Badge.tsx',
    'components/Card': 'src/components/Card.tsx',
    'components/Input': 'src/components/Input.tsx',
    'components/Select': 'src/components/Select.tsx',
    'components/Skeleton': 'src/components/Skeleton.tsx',
    'components/Tabs': 'src/components/Tabs.tsx',
    'components/Textarea': 'src/components/Textarea.tsx',
    'components/ThemeToggle': 'src/components/ThemeToggle.tsx',
    'components/SafeImage': 'src/components/SafeImage.tsx',
    'components/XPProgressBar': 'src/components/XPProgressBar.tsx',
    'components/StreakIndicator': 'src/components/StreakIndicator.tsx',
  },
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  external: [
    'react',
    'react-dom',
    'react/jsx-runtime',
    'lucide-react',
    'next-themes',
    'next/image',
  ],
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
});
