/**
 * Component Discovery Types
 */

export type { ComponentMeta, PropMeta, VariantMeta, ExampleMeta, PackageScanResult, ComponentCategory, SimplePropType } from "../types";

/**
 * Options for component scanner
 */
export interface ScannerOptions {
  /** Package name to scan (e.g., "@mw/ui") */
  packageName: string;
  /** Path to package root */
  packagePath: string;
  /** Glob patterns to include */
  include?: string[];
  /** Glob patterns to exclude */
  exclude?: string[];
  /** Whether to extract full prop types */
  extractProps?: boolean;
  /** Whether to extract CVA variants */
  extractVariants?: boolean;
}

/**
 * Options for props extraction
 */
export interface PropsExtractorOptions {
  /** TypeScript compiler options override */
  compilerOptions?: Record<string, unknown>;
  /** Whether to resolve type aliases */
  resolveTypeAliases?: boolean;
  /** Maximum depth for nested types */
  maxTypeDepth?: number;
}
