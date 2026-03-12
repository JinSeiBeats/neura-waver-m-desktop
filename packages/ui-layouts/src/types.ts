/**
 * Shared types for layout components
 * @module packages/ui-layouts/types
 */

import type { ReactNode } from 'react';

/**
 * Responsive breakpoint configuration
 */
export interface BreakpointConfig {
  /** Mobile first (default) */
  sm?: LayoutConfig;
  /** Medium screens */
  md?: LayoutConfig;
  /** Large screens */
  lg?: LayoutConfig;
  /** Extra large screens */
  xl?: LayoutConfig;
  /** 2xl screens */
  '2xl'?: LayoutConfig;
}

/**
 * Layout configuration options
 */
export interface LayoutConfig {
  /** Whether sidebar is visible */
  sidebarVisible?: boolean;
  /** Whether sidebar is collapsed */
  sidebarCollapsed?: boolean;
  /** Grid columns */
  columns?: number;
  /** Gap between items */
  gap?: string;
  /** Padding */
  padding?: string;
}

/**
 * Base layout props shared across all layouts
 */
export interface BaseLayoutProps {
  /** Main content */
  children: ReactNode;
  /** Additional CSS classes */
  className?: string;
  /** Header slot */
  header?: ReactNode;
  /** Footer slot */
  footer?: ReactNode;
  /** Responsive configuration */
  breakpoints?: BreakpointConfig;
}

/**
 * Dashboard layout props
 */
export interface DashboardLayoutProps extends BaseLayoutProps {
  /** Sidebar content */
  sidebar?: ReactNode;
  /** Sidebar position */
  sidebarPosition?: 'left' | 'right';
  /** Whether sidebar is collapsible */
  sidebarCollapsible?: boolean;
  /** Default collapsed state */
  defaultCollapsed?: boolean;
  /** Top navigation bar */
  topNav?: ReactNode;
  /** Breadcrumb content */
  breadcrumb?: ReactNode;
}

/**
 * App shell layout props
 */
export interface AppShellLayoutProps extends BaseLayoutProps {
  /** Navigation content */
  navigation?: ReactNode;
  /** Navigation position */
  navPosition?: 'left' | 'top' | 'bottom';
  /** Whether nav is collapsible */
  navCollapsible?: boolean;
  /** Default nav collapsed state */
  defaultNavCollapsed?: boolean;
  /** Fixed header */
  fixedHeader?: boolean;
  /** Fixed footer */
  fixedFooter?: boolean;
}

/**
 * Marketing section props
 */
export interface MarketingSectionProps {
  /** Section content */
  children?: ReactNode;
  /** Additional CSS classes */
  className?: string;
  /** Background variant */
  background?: 'default' | 'muted' | 'primary' | 'gradient';
  /** Section ID for anchor links */
  id?: string;
}

/**
 * Hero section props
 */
export interface HeroSectionProps extends MarketingSectionProps {
  /** Main headline */
  title: string;
  /** Subtitle/description */
  subtitle?: string;
  /** Primary CTA button */
  primaryAction?: ReactNode;
  /** Secondary CTA button */
  secondaryAction?: ReactNode;
  /** Hero image/illustration */
  media?: ReactNode;
  /** Media position */
  mediaPosition?: 'left' | 'right' | 'bottom' | 'background';
  /** Text alignment */
  align?: 'left' | 'center' | 'right';
}

/**
 * Feature grid props
 */
export interface FeatureGridProps extends MarketingSectionProps {
  /** Section title */
  title?: string;
  /** Section subtitle */
  subtitle?: string;
  /** Feature items */
  features: FeatureItem[];
  /** Number of columns */
  columns?: 2 | 3 | 4;
}

/**
 * Individual feature item
 */
export interface FeatureItem {
  /** Feature icon */
  icon?: ReactNode;
  /** Feature title */
  title: string;
  /** Feature description */
  description: string;
  /** Optional link */
  href?: string;
}

/**
 * Pricing table props
 */
export interface PricingTableProps extends MarketingSectionProps {
  /** Section title */
  title?: string;
  /** Section subtitle */
  subtitle?: string;
  /** Pricing plans */
  plans: PricingPlan[];
  /** Highlighted plan index */
  highlightedPlan?: number;
}

/**
 * Individual pricing plan
 */
export interface PricingPlan {
  /** Plan name */
  name: string;
  /** Plan description */
  description?: string;
  /** Price display */
  price: string;
  /** Billing period */
  period?: string;
  /** Feature list */
  features: string[];
  /** CTA button */
  action?: ReactNode;
  /** Whether this is the recommended plan */
  recommended?: boolean;
}

/**
 * Form layout props
 */
export interface FormLayoutProps extends BaseLayoutProps {
  /** Form title */
  title?: string;
  /** Form description */
  description?: string;
  /** Form actions (submit, cancel buttons) */
  actions?: ReactNode;
  /** Maximum width */
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

/**
 * Multi-step form props
 */
export interface MultiStepFormProps extends FormLayoutProps {
  /** Steps configuration */
  steps: FormStep[];
  /** Current step index */
  currentStep: number;
  /** On step change callback */
  onStepChange?: (step: number) => void;
  /** Whether to show step navigation */
  showStepNav?: boolean;
  /** Allow jumping to any step */
  allowJump?: boolean;
}

/**
 * Individual form step
 */
export interface FormStep {
  /** Step title */
  title: string;
  /** Step description */
  description?: string;
  /** Step content */
  content: ReactNode;
  /** Optional validation function */
  validate?: () => boolean | Promise<boolean>;
  /** Whether step is optional */
  optional?: boolean;
}

/**
 * Settings layout props
 */
export interface SettingsLayoutProps extends FormLayoutProps {
  /** Settings sections */
  sections: SettingsSection[];
  /** Active section ID */
  activeSection?: string;
  /** On section change callback */
  onSectionChange?: (sectionId: string) => void;
  /** Show section navigation */
  showNav?: boolean;
}

/**
 * Individual settings section
 */
export interface SettingsSection {
  /** Section ID */
  id: string;
  /** Section title */
  title: string;
  /** Section description */
  description?: string;
  /** Section content */
  content: ReactNode;
  /** Section icon */
  icon?: ReactNode;
}
