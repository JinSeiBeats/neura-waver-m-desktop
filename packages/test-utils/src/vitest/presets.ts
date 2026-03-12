import path from 'path';
import type { UserConfig } from 'vitest/config';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface PresetOptions {
  /** Absolute path to the project root. Defaults to process.cwd(). */
  rootDir?: string;

  /** Additional path aliases to merge into resolve.alias. */
  alias?: Record<string, string>;

  /** Extra glob patterns to include in tests. */
  include?: string[];

  /** Extra glob patterns to exclude from tests. */
  exclude?: string[];

  /** Additional source paths to include in coverage. */
  coverageInclude?: string[];

  /** Additional source paths to exclude from coverage. */
  coverageExclude?: string[];

  /** Override the vitest environment (jsdom, node, happy-dom, etc.). */
  environment?: string;

  /** Path(s) to setup files, appended to the preset defaults. */
  setupFiles?: string[];

  /** Any additional Vitest UserConfig to deep-merge. */
  overrides?: UserConfig;
}

// ---------------------------------------------------------------------------
// Deep merge helper
// ---------------------------------------------------------------------------

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function deepMerge<T extends object>(target: T, source: object): T {
  const result = { ...target } as Record<string, unknown>;
  const src = source as Record<string, unknown>;
  for (const key of Object.keys(src)) {
    const targetVal = result[key];
    const sourceVal = src[key];
    if (Array.isArray(targetVal) && Array.isArray(sourceVal)) {
      result[key] = [...targetVal, ...sourceVal];
    } else if (isPlainObject(targetVal) && isPlainObject(sourceVal)) {
      result[key] = deepMerge(targetVal as Record<string, unknown>, sourceVal);
    } else {
      result[key] = sourceVal;
    }
  }
  return result as T;
}

// ---------------------------------------------------------------------------
// Presets
// ---------------------------------------------------------------------------

/**
 * Vitest config preset for Next.js app repos.
 *
 * - jsdom environment
 * - React plugin via @vitejs/plugin-react
 * - `@/` alias pointing to `<rootDir>/src`
 * - Coverage for src/lib, src/actions, src/db/queries
 * - Setup file at `./src/test/setup.ts` (if you provide one)
 */
export function createNextjsAppConfig(options: PresetOptions = {}): UserConfig {
  const rootDir = options.rootDir ?? process.cwd();

  const base: UserConfig = {
    plugins: [],
    test: {
      environment: options.environment ?? 'jsdom',
      globals: true,
      include: [
        'src/**/*.{test,spec}.{ts,tsx}',
        ...(options.include ?? []),
      ],
      exclude: [
        'node_modules',
        'dist',
        '.next',
        ...(options.exclude ?? []),
      ],
      setupFiles: [
        ...(options.setupFiles ?? []),
      ],
      coverage: {
        provider: 'v8' as const,
        reporter: ['text', 'json-summary'],
        include: [
          'src/lib/**',
          'src/actions/**',
          'src/db/queries/**',
          ...(options.coverageInclude ?? []),
        ],
        exclude: [
          'src/test/**',
          ...(options.coverageExclude ?? []),
        ],
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(rootDir, './src'),
        ...(options.alias ?? {}),
      },
    },
  };

  // Attempt to load @vitejs/plugin-react — it is an optional peer dep.
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const react = require('@vitejs/plugin-react');
    const plugin = typeof react === 'function' ? react() : react.default();
    (base.plugins as unknown[]).push(plugin);
  } catch {
    // @vitejs/plugin-react not installed — skip
  }

  if (options.overrides) {
    return deepMerge(base, options.overrides);
  }

  return base;
}

/**
 * Vitest config preset for shared Node.js packages (no DOM, no React).
 *
 * - node environment
 * - Coverage for src/lib, src/stores, src/hooks
 */
export function createNodePackageConfig(options: PresetOptions = {}): UserConfig {
  const rootDir = options.rootDir ?? process.cwd();

  const base: UserConfig = {
    test: {
      environment: options.environment ?? 'node',
      globals: true,
      include: [
        'src/**/*.{test,spec}.{ts,tsx}',
        ...(options.include ?? []),
      ],
      exclude: [
        'node_modules',
        'dist',
        ...(options.exclude ?? []),
      ],
      setupFiles: [
        ...(options.setupFiles ?? []),
      ],
      coverage: {
        provider: 'v8' as const,
        reporter: ['text', 'json-summary'],
        include: [
          'src/lib/**',
          'src/stores/**',
          'src/hooks/**',
          ...(options.coverageInclude ?? []),
        ],
        exclude: [
          'src/test/**',
          ...(options.coverageExclude ?? []),
        ],
      },
    },
    resolve: {
      alias: {
        ...(options.alias ?? {}),
      },
    },
  };

  // Only add the default @/ alias if rootDir was explicitly set or we detect a src/ dir
  if (options.rootDir) {
    base.resolve!.alias = {
      '@': path.resolve(rootDir, './src'),
      ...(options.alias ?? {}),
    };
  }

  if (options.overrides) {
    return deepMerge(base, options.overrides);
  }

  return base;
}

/**
 * Vitest config preset for Express/worker services.
 *
 * - node environment
 * - Broad coverage for src/
 * - No React, no DOM
 */
export function createExpressWorkerConfig(options: PresetOptions = {}): UserConfig {
  const rootDir = options.rootDir ?? process.cwd();

  const base: UserConfig = {
    test: {
      environment: options.environment ?? 'node',
      globals: true,
      include: [
        'src/**/*.{test,spec}.{ts,tsx}',
        ...(options.include ?? []),
      ],
      exclude: [
        'node_modules',
        'dist',
        ...(options.exclude ?? []),
      ],
      setupFiles: [
        ...(options.setupFiles ?? []),
      ],
      coverage: {
        provider: 'v8' as const,
        reporter: ['text', 'json-summary'],
        include: [
          'src/**',
          ...(options.coverageInclude ?? []),
        ],
        exclude: [
          'src/test/**',
          'src/**/*.{test,spec}.{ts,tsx}',
          ...(options.coverageExclude ?? []),
        ],
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(rootDir, './src'),
        ...(options.alias ?? {}),
      },
    },
  };

  if (options.overrides) {
    return deepMerge(base, options.overrides);
  }

  return base;
}
