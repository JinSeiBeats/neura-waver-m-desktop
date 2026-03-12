/**
 * @mw/ui-dev-tools Type Definitions
 */

/**
 * Component metadata extracted from source
 */
export interface ComponentMeta {
  /** Component name (e.g., "Button") */
  name: string;
  /** Display name for UI */
  displayName: string;
  /** Component description from JSDoc */
  description?: string;
  /** Category in atomic design (atoms, molecules, organisms, templates) */
  category: ComponentCategory;
  /** File path relative to package root */
  filePath: string;
  /** Extracted props with types */
  props: PropMeta[];
  /** CVA variants if using class-variance-authority */
  variants?: VariantMeta[];
  /** Tags for filtering/search */
  tags?: string[];
  /** Example usage code */
  examples?: ExampleMeta[];
}

export type ComponentCategory = "atoms" | "molecules" | "organisms" | "templates" | "hooks" | "utils";

/**
 * Property metadata
 */
export interface PropMeta {
  /** Prop name */
  name: string;
  /** TypeScript type as string */
  type: string;
  /** Simplified type for UI rendering */
  simpleType: SimplePropType;
  /** Whether prop is required */
  required: boolean;
  /** Default value if any */
  defaultValue?: string;
  /** Description from JSDoc */
  description?: string;
  /** Possible values for enums/unions */
  options?: string[];
}

export type SimplePropType =
  | "string"
  | "number"
  | "boolean"
  | "function"
  | "object"
  | "array"
  | "node"
  | "element"
  | "enum"
  | "union"
  | "unknown";

/**
 * CVA variant metadata
 */
export interface VariantMeta {
  /** Variant name (e.g., "variant", "size") */
  name: string;
  /** Available options */
  options: string[];
  /** Default value */
  defaultValue?: string;
  /** Description */
  description?: string;
}

/**
 * Example code metadata
 */
export interface ExampleMeta {
  /** Example title */
  title: string;
  /** Example description */
  description?: string;
  /** Example code */
  code: string;
  /** Language for syntax highlighting */
  language?: "tsx" | "jsx" | "typescript" | "javascript";
}

/**
 * Package scan result
 */
export interface PackageScanResult {
  /** Package name */
  packageName: string;
  /** Package version */
  version: string;
  /** Discovered components */
  components: ComponentMeta[];
  /** Scan timestamp */
  scannedAt: Date;
  /** Any errors during scan */
  errors?: string[];
}

/**
 * Theme color in various formats
 */
export interface ThemeColor {
  /** HSL values (h: 0-360, s: 0-100, l: 0-100) */
  hsl: { h: number; s: number; l: number };
  /** CSS HSL string (e.g., "262 83% 58%") */
  hslString: string;
  /** Hex color (e.g., "#7C3AED") */
  hex: string;
  /** RGB values (0-255) */
  rgb: { r: number; g: number; b: number };
}

/**
 * WCAG contrast result
 */
export interface ContrastResult {
  /** Contrast ratio (1-21) */
  ratio: number;
  /** AA compliance for normal text (4.5:1) */
  aa: boolean;
  /** AA compliance for large text (3:1) */
  aaLarge: boolean;
  /** AAA compliance for normal text (7:1) */
  aaa: boolean;
  /** AAA compliance for large text (4.5:1) */
  aaaLarge: boolean;
  /** Rating description */
  rating: "poor" | "acceptable" | "good" | "excellent";
}

/**
 * Font metadata from Google Fonts
 */
export interface FontMeta {
  /** Font family name */
  family: string;
  /** Available weights */
  weights: number[];
  /** Available styles */
  styles: ("normal" | "italic")[];
  /** Font category */
  category: "serif" | "sans-serif" | "display" | "handwriting" | "monospace";
  /** Google Fonts URL */
  url?: string;
}

/**
 * Generated code output
 */
export interface GeneratedCode {
  /** Generated code string */
  code: string;
  /** Code language */
  language: "tsx" | "jsx" | "css" | "json" | "typescript";
  /** Filename suggestion */
  filename?: string;
  /** Any imports needed */
  imports?: string[];
}

/**
 * Layout node for layout builder
 */
export interface LayoutNode {
  /** Unique node ID */
  id: string;
  /** Node type (component name or layout primitive) */
  type: string;
  /** Props for this node */
  props: Record<string, unknown>;
  /** Tailwind classes */
  className?: string;
  /** Children nodes */
  children?: LayoutNode[];
  /** Parent node ID */
  parentId?: string | null;
}

/**
 * Saved layout
 */
export interface SavedLayout {
  /** Layout ID */
  id: string;
  /** Layout name */
  name: string;
  /** Root node */
  root: LayoutNode;
  /** Creation date */
  createdAt: Date;
  /** Last modified date */
  updatedAt: Date;
  /** Viewport it was designed for */
  viewport?: "mobile" | "tablet" | "desktop";
}
