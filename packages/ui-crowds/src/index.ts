/**
 * @mw/ui-crowds - Extended UI component library
 *
 * Combines CROWDS components + @mw/ui + tweakcn theming system
 *
 * @example
 * ```tsx
 * // Full import
 * import { Button, ThemeProvider, useTheme } from '@mw/ui-crowds';
 *
 * // Subpath imports (recommended for tree-shaking)
 * import { Button, Badge } from '@mw/ui-crowds/atoms';
 * import { FormField } from '@mw/ui-crowds/molecules';
 * import { ThemeProvider, useTheme } from '@mw/ui-crowds/theme';
 * ```
 */

// ===== THEME SYSTEM =====
export * from "./theme";

// ===== RE-EXPORT @mw/ui (only confirmed exports) =====
export {
  // Atoms from @mw/ui
  Button,
  type ButtonProps,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  // Molecules from @mw/ui
  WorkerCard,
  type WorkerCardProps,
  AgentCard,
  GitActivityFeed,
  // Organisms from @mw/ui
  AlertBanner,
  AgentHealthGrid,
  SwimlaneRow,
} from "@mw/ui";

// ===== COMPONENTS (crowds-ui components) =====
export * from "./components/atoms";
export * from "./components/molecules";
export * from "./components/organisms";
export * from "./components/templates";
export * from "./components/pages";

// ===== HOOKS =====
export * from "./hooks";

// ===== UTILITIES =====
export { cn } from "./lib/utils";
