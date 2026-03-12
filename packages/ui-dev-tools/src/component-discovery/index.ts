/**
 * Component Discovery Module
 *
 * Utilities for discovering and analyzing React components.
 */

// Types
export type {
  ComponentMeta,
  PropMeta,
  VariantMeta,
  ExampleMeta,
  PackageScanResult,
  ComponentCategory,
  SimplePropType,
  ScannerOptions,
  PropsExtractorOptions,
} from "./types";

// Scanner utilities
export {
  inferCategory,
  toDisplayName,
  createComponentRegistry,
  groupByCategory,
  searchComponents,
  filterByCategory,
  sortByName,
  createMockScanResult,
  createScannerOptions,
} from "./scanner";

// Props extraction
export {
  mapToSimpleType,
  extractUnionOptions,
  parsePropsFromTypeString,
  COMMON_REACT_PROPS,
  COMMON_EVENT_PROPS,
  mergeProps,
} from "./props-extractor";
