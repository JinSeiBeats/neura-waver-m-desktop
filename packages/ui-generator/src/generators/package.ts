/**
 * Package Scaffold Generator
 *
 * Generates complete @mw/ui-* package structure
 */

import type { ThemeTokens, GeneratedFile, ComponentVariant } from '../types';

/**
 * Reserved package names that cannot be used
 */
const RESERVED_NAMES = new Set([
  'node',
  'react',
  'npm',
  'yarn',
  'pnpm',
  'next',
  'express',
  'test',
  'build',
  'dist',
  'src',
]);

/**
 * Validate a package name
 */
export function validatePackageName(name: string): { valid: boolean; error?: string } {
  // Empty check
  if (!name || name.length === 0) {
    return { valid: false, error: 'Package name is required' };
  }

  // Minimum length
  if (name.length < 2) {
    return { valid: false, error: 'Package name must be at least 2 characters' };
  }

  // Maximum length
  if (name.length > 214) {
    return { valid: false, error: 'Package name must be less than 214 characters' };
  }

  // Must be lowercase with hyphens allowed
  if (!/^[a-z][a-z0-9-]*$/.test(name)) {
    return { valid: false, error: 'Package name must be lowercase and can only contain letters, numbers, and hyphens' };
  }

  // No dots
  if (name.includes('.')) {
    return { valid: false, error: 'Package name cannot contain dots' };
  }

  // No spaces
  if (name.includes(' ')) {
    return { valid: false, error: 'Package name cannot contain spaces' };
  }

  // Reserved names
  if (RESERVED_NAMES.has(name)) {
    return { valid: false, error: `'${name}' is a reserved name` };
  }

  return { valid: true };
}

/**
 * Generate all package files
 */
export function generatePackageFiles(
  packageName: string,
  description: string,
  theme: ThemeTokens,
  components: ComponentVariant[]
): GeneratedFile[] {
  const files: GeneratedFile[] = [];

  // Package.json
  files.push({
    path: 'package.json',
    type: 'config',
    content: JSON.stringify(
      {
        name: `@mw/ui-${packageName}`,
        version: '0.1.0',
        description,
        type: 'module',
        main: './dist/index.js',
        module: './dist/index.mjs',
        types: './dist/index.d.ts',
        exports: {
          '.': {
            import: './dist/index.mjs',
            require: './dist/index.js',
            types: './dist/index.d.ts',
          },
          './theme': {
            import: './dist/theme.mjs',
            require: './dist/theme.js',
            types: './dist/theme.d.ts',
          },
        },
        files: ['dist'],
        scripts: {
          build: 'tsup',
          dev: 'tsup --watch',
          lint: 'eslint src --ext .ts,.tsx',
          typecheck: 'tsc --noEmit',
        },
        peerDependencies: {
          react: '>=18.0.0',
          'react-dom': '>=18.0.0',
        },
        devDependencies: {
          '@types/react': '^18.3.18',
          '@types/react-dom': '^18.3.5',
          clsx: '^2.1.1',
          'tailwind-merge': '^2.6.0',
          tsup: '^8.3.6',
          typescript: '^5.7.3',
        },
      },
      null,
      2
    ),
  });

  // tsconfig.json
  files.push({
    path: 'tsconfig.json',
    type: 'config',
    content: JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          moduleResolution: 'bundler',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          jsx: 'react-jsx',
          declaration: true,
          declarationMap: true,
          sourceMap: true,
          outDir: './dist',
          rootDir: './src',
          strict: true,
          esModuleInterop: true,
          skipLibCheck: true,
        },
        include: ['src/**/*'],
        exclude: ['node_modules', 'dist'],
      },
      null,
      2
    ),
  });

  // tsup.config.ts
  files.push({
    path: 'tsup.config.ts',
    type: 'config',
    content: `import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/theme.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ['react', 'react-dom'],
});`,
  });

  // Utils
  files.push({
    path: 'src/utils.ts',
    type: 'utility',
    content: `import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}`,
  });

  // Theme
  files.push({
    path: 'src/theme.ts',
    type: 'config',
    content: `/**
 * Theme tokens for @mw/ui-${packageName}
 */

export const theme = ${JSON.stringify(theme, null, 2)} as const;

export type Theme = typeof theme;

/**
 * CSS variables for the theme
 */
export const cssVariables = \`
:root {
  --background: ${hexToHSL(theme.colors.background)};
  --foreground: ${hexToHSL(theme.colors.foreground)};
  --card: ${hexToHSL(theme.colors.background)};
  --card-foreground: ${hexToHSL(theme.colors.foreground)};
  --primary: ${hexToHSL(theme.colors.primary)};
  --primary-foreground: ${hexToHSL(theme.colors.foreground)};
  --secondary: ${hexToHSL(theme.colors.secondary)};
  --secondary-foreground: ${hexToHSL(theme.colors.foreground)};
  --muted: ${hexToHSL(theme.colors.muted)};
  --muted-foreground: ${hexToHSL(theme.colors.foreground)};
  --accent: ${hexToHSL(theme.colors.accent)};
  --accent-foreground: ${hexToHSL(theme.colors.foreground)};
  --border: ${hexToHSL(theme.colors.border)};
  --ring: ${hexToHSL(theme.colors.primary)};
  --radius: ${theme.borderRadius.md};
}
\`;`,
  });

  // Components
  for (const component of components) {
    files.push({
      path: `src/components/${component.name}.tsx`,
      type: 'component',
      content: component.code,
    });
  }

  // Index
  files.push({
    path: 'src/index.ts',
    type: 'index',
    content: `/**
 * @mw/ui-${packageName}
 * ${description}
 */

// Utilities
export { cn } from './utils';

// Theme
export { theme, cssVariables } from './theme';
export type { Theme } from './theme';

// Components
${components.map((c) => `export * from './components/${c.name}';`).join('\n')}`,
  });

  // Tailwind config
  files.push({
    path: 'tailwind.config.js',
    type: 'config',
    content: `/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        ring: 'hsl(var(--ring))',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [],
};`,
  });

  return files;
}

/**
 * Convert hex color to HSL string
 */
function hexToHSL(hex: string): string {
  // Remove # if present
  hex = hex.replace('#', '');

  // Parse hex values
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}
