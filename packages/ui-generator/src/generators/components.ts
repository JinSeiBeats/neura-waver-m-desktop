/**
 * Component Code Generator
 *
 * Generates React component code based on theme tokens.
 * Supports both AI-powered generation (GLM-4.7) and template-based fallback.
 */

import type { ThemeTokens, ComponentVariant } from '../types';
import type { AIThemeResponse, DesignIntent, AIClientConfig, AIComponentResponse } from '../ai/types';

/**
 * Available component types
 */
export type ComponentType = 'button' | 'card' | 'input' | 'badge' | 'avatar' | 'alert';

/**
 * Generate all component variants for a theme
 */
export function generateComponents(theme: ThemeTokens, types?: ComponentType[]): ComponentVariant[] {
  const componentTypes = types || ['button', 'card', 'input', 'badge'];

  return componentTypes.map((type) => {
    switch (type) {
      case 'button':
        return generateButton(theme);
      case 'card':
        return generateCard(theme);
      case 'input':
        return generateInput(theme);
      case 'badge':
        return generateBadge(theme);
      case 'avatar':
        return generateAvatar(theme);
      case 'alert':
        return generateAlert(theme);
      default:
        return generateButton(theme);
    }
  });
}

function generateButton(_theme: ThemeTokens): ComponentVariant {
  return {
    name: 'Button',
    component: 'Button',
    description: 'Interactive button component with multiple variants',
    code: `import { forwardRef } from 'react';
import { cn } from '../utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          'disabled:pointer-events-none disabled:opacity-50',
          {
            'bg-primary text-primary-foreground shadow hover:bg-primary/90': variant === 'primary',
            'bg-secondary text-secondary-foreground hover:bg-secondary/80': variant === 'secondary',
            'border border-border bg-background hover:bg-accent hover:text-accent-foreground': variant === 'outline',
            'hover:bg-accent hover:text-accent-foreground': variant === 'ghost',
            'bg-destructive text-destructive-foreground hover:bg-destructive/90': variant === 'destructive',
          },
          {
            'h-8 px-3 text-sm': size === 'sm',
            'h-10 px-4 text-sm': size === 'md',
            'h-12 px-6 text-base': size === 'lg',
          },
          className
        )}
        {...props}
      >
        {loading && <span className="animate-spin">⟳</span>}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';`,
  };
}

function generateCard(_theme: ThemeTokens): ComponentVariant {
  return {
    name: 'Card',
    component: 'Card',
    description: 'Content container component with header, content, and footer sections',
    code: `import { forwardRef } from 'react';
import { cn } from '../utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-lg border border-border bg-card text-card-foreground shadow-md',
        className
      )}
      {...props}
    />
  )
);
Card.displayName = 'Card';

export const CardHeader = forwardRef<HTMLDivElement, CardProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex flex-col space-y-1.5 p-6', className)}
      {...props}
    />
  )
);
CardHeader.displayName = 'CardHeader';

export const CardTitle = forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn('text-lg font-semibold leading-none tracking-tight', className)}
      {...props}
    />
  )
);
CardTitle.displayName = 'CardTitle';

export const CardDescription = forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  )
);
CardDescription.displayName = 'CardDescription';

export const CardContent = forwardRef<HTMLDivElement, CardProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('p-6 pt-0', className)} {...props} />
  )
);
CardContent.displayName = 'CardContent';

export const CardFooter = forwardRef<HTMLDivElement, CardProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center p-6 pt-0', className)}
      {...props}
    />
  )
);
CardFooter.displayName = 'CardFooter';`,
  };
}

function generateInput(_theme: ThemeTokens): ComponentVariant {
  return {
    name: 'Input',
    component: 'Input',
    description: 'Text input component with label and error states',
    code: `import { forwardRef } from 'react';
import { cn } from '../utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', label, error, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\\s+/g, '-');

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-2 block text-sm font-medium text-foreground"
          >
            {label}
          </label>
        )}
        <input
          type={type}
          id={inputId}
          ref={ref}
          className={cn(
            'flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm',
            'placeholder:text-muted-foreground',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error && 'border-destructive focus-visible:ring-destructive',
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1 text-sm text-destructive">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';`,
  };
}

function generateBadge(_theme: ThemeTokens): ComponentVariant {
  return {
    name: 'Badge',
    component: 'Badge',
    description: 'Status indicator component with multiple variants',
    code: `import { forwardRef } from 'react';
import { cn } from '../utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'outline';
}

export const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
          {
            'bg-primary text-primary-foreground': variant === 'default',
            'bg-secondary text-secondary-foreground': variant === 'secondary',
            'bg-green-500/20 text-green-500': variant === 'success',
            'bg-amber-500/20 text-amber-500': variant === 'warning',
            'bg-destructive text-destructive-foreground': variant === 'destructive',
            'border border-border text-foreground': variant === 'outline',
          },
          className
        )}
        {...props}
      />
    );
  }
);

Badge.displayName = 'Badge';`,
  };
}

function generateAvatar(_theme: ThemeTokens): ComponentVariant {
  return {
    name: 'Avatar',
    component: 'Avatar',
    description: 'User avatar component with fallback initials',
    code: `import { forwardRef } from 'react';
import { cn } from '../utils';

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  fallback?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, alt, fallback, size = 'md', ...props }, ref) => {
    const initials = fallback || alt?.slice(0, 2).toUpperCase() || '?';

    return (
      <div
        ref={ref}
        className={cn(
          'relative flex shrink-0 overflow-hidden rounded-full bg-muted',
          {
            'h-8 w-8 text-xs': size === 'sm',
            'h-10 w-10 text-sm': size === 'md',
            'h-12 w-12 text-base': size === 'lg',
          },
          className
        )}
        {...props}
      >
        {src ? (
          <img
            src={src}
            alt={alt}
            className="aspect-square h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center font-medium text-muted-foreground">
            {initials}
          </span>
        )}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';`,
  };
}

function generateAlert(_theme: ThemeTokens): ComponentVariant {
  return {
    name: 'Alert',
    component: 'Alert',
    description: 'Alert component for displaying important messages',
    code: `import { forwardRef } from 'react';
import { cn } from '../utils';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'info' | 'success' | 'warning' | 'destructive';
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="alert"
        className={cn(
          'relative w-full rounded-lg border p-4',
          {
            'bg-background text-foreground border-border': variant === 'default',
            'bg-blue-500/10 text-blue-500 border-blue-500/30': variant === 'info',
            'bg-green-500/10 text-green-500 border-green-500/30': variant === 'success',
            'bg-amber-500/10 text-amber-500 border-amber-500/30': variant === 'warning',
            'bg-destructive/10 text-destructive border-destructive/30': variant === 'destructive',
          },
          className
        )}
        {...props}
      />
    );
  }
);

Alert.displayName = 'Alert';

export const AlertTitle = forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h5
      ref={ref}
      className={cn('mb-1 font-medium leading-none tracking-tight', className)}
      {...props}
    />
  )
);
AlertTitle.displayName = 'AlertTitle';

export const AlertDescription = forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('text-sm [&_p]:leading-relaxed', className)}
      {...props}
    />
  )
);
AlertDescription.displayName = 'AlertDescription';`,
  };
}

// ============================================================================
// AI-Powered Component Generation
// ============================================================================

/**
 * Extended component types for AI generation (22 total)
 */
export type AIComponentType =
  // Atoms (13)
  | 'button'
  | 'input'
  | 'badge'
  | 'avatar'
  | 'checkbox'
  | 'switch'
  | 'radio'
  | 'spinner'
  | 'progress'
  | 'divider'
  | 'link'
  | 'label'
  | 'tooltip'
  // Molecules (9)
  | 'card'
  | 'dialog'
  | 'menu'
  | 'select'
  | 'tabs'
  | 'alert'
  | 'accordion'
  | 'field'
  | 'breadcrumb';

/**
 * Options for AI-powered component generation
 */
export interface AIComponentOptions {
  /** Theme tokens (AI format) */
  theme: AIThemeResponse;
  /** Design intent from analysis */
  designIntent: DesignIntent;
  /** Components to generate (default: all 22) */
  components?: AIComponentType[];
  /** AI model configuration */
  aiConfig?: AIClientConfig;
}

/**
 * Generate components using AI (GLM-4.7)
 *
 * This function uses AI to generate production-quality React components
 * that match the design intent and theme tokens.
 *
 * @example
 * ```ts
 * const components = await generateComponentsWithAI({
 *   theme: aiTheme,
 *   designIntent: intent,
 *   components: ['button', 'card', 'input'],
 * });
 * ```
 */
export async function generateComponentsWithAI(options: AIComponentOptions): Promise<ComponentVariant[]> {
  const { generateAllComponents, createAIClient, ATOM_TYPES, MOLECULE_TYPES } = await import('../ai');

  const client = options.aiConfig ? createAIClient(options.aiConfig) : createAIClient();

  // Use specified components or all 22
  const componentNames = options.components || [...ATOM_TYPES, ...MOLECULE_TYPES];

  try {
    const aiComponents = await generateAllComponents(
      options.theme,
      options.designIntent,
      componentNames,
      client
    );

    // Convert AI component responses to ComponentVariant format
    return aiComponents.map(convertAIComponentToVariant);
  } catch (error) {
    console.warn('AI component generation failed, using templates:', error);
    // Fallback to template-based generation
    return generateComponents(
      convertAIThemeToThemeTokens(options.theme),
      options.components?.filter((c) => ['button', 'card', 'input', 'badge', 'avatar', 'alert'].includes(c)) as ComponentType[]
    );
  }
}

/**
 * Generate a single component using AI
 */
export async function generateSingleComponentWithAI(
  componentName: AIComponentType,
  theme: AIThemeResponse,
  designIntent: DesignIntent,
  aiConfig?: AIClientConfig
): Promise<ComponentVariant> {
  const { generateSingleComponent, createAIClient, COMPONENT_SPECS } = await import('../ai');

  const client = aiConfig ? createAIClient(aiConfig) : createAIClient();
  const spec = COMPONENT_SPECS[componentName];
  const componentType = spec?.type || 'atom';

  try {
    const aiComponent = await generateSingleComponent(
      componentName,
      componentType,
      theme,
      designIntent,
      spec?.variants,
      client
    );

    return convertAIComponentToVariant(aiComponent);
  } catch (error) {
    console.warn(`AI generation failed for ${componentName}, using template:`, error);
    // Fallback to template if available
    const templates = generateComponents(convertAIThemeToThemeTokens(theme), [componentName as ComponentType]);
    return templates[0] || {
      name: componentName,
      component: componentName,
      description: `${componentName} component`,
      code: `// AI generation failed, template not available for ${componentName}`,
    };
  }
}

/**
 * Convert AI component response to ComponentVariant
 */
function convertAIComponentToVariant(aiComponent: AIComponentResponse): ComponentVariant {
  return {
    name: aiComponent.name,
    component: aiComponent.displayName,
    description: aiComponent.description,
    code: aiComponent.code,
  };
}

/**
 * Convert AI theme to standard ThemeTokens (for template fallback)
 */
function convertAIThemeToThemeTokens(aiTheme: AIThemeResponse): ThemeTokens {
  return {
    colors: {
      primary: aiTheme.colors.primary,
      secondary: aiTheme.colors.secondary,
      accent: aiTheme.colors.accent,
      background: aiTheme.colors.background,
      foreground: aiTheme.colors.foreground,
      muted: aiTheme.colors.muted,
      border: aiTheme.colors.border,
      destructive: aiTheme.colors.destructive,
      success: aiTheme.colors.success,
      warning: aiTheme.colors.warning,
    },
    spacing: {
      xs: aiTheme.spacing.xs,
      sm: aiTheme.spacing.sm,
      md: aiTheme.spacing.md,
      lg: aiTheme.spacing.lg,
      xl: aiTheme.spacing.xl,
      '2xl': aiTheme.spacing['2xl'],
      '3xl': aiTheme.spacing['3xl'],
    },
    typography: {
      fontFamily: aiTheme.typography.fontFamily,
      fontSize: {
        xs: aiTheme.typography.scale.xs,
        sm: aiTheme.typography.scale.sm,
        base: aiTheme.typography.scale.base,
        lg: aiTheme.typography.scale.lg,
        xl: aiTheme.typography.scale.xl,
        '2xl': aiTheme.typography.scale['2xl'],
        '3xl': aiTheme.typography.scale['3xl'],
        '4xl': aiTheme.typography.scale['4xl'],
      },
      fontWeight: {
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      lineHeight: {
        tight: '1.25',
        normal: '1.5',
        relaxed: '1.75',
      },
    },
    borderRadius: {
      none: aiTheme.borderRadius.none,
      sm: aiTheme.borderRadius.sm,
      md: aiTheme.borderRadius.md,
      lg: aiTheme.borderRadius.lg,
      xl: aiTheme.borderRadius.xl,
      full: aiTheme.borderRadius.full,
    },
    shadows: {
      sm: aiTheme.shadows.sm,
      md: aiTheme.shadows.md,
      lg: aiTheme.shadows.lg,
      xl: aiTheme.shadows.xl,
    },
  };
}

/**
 * Get list of all available AI component types
 */
export function getAvailableAIComponents(): {
  atoms: AIComponentType[];
  molecules: AIComponentType[];
} {
  return {
    atoms: ['button', 'input', 'badge', 'avatar', 'checkbox', 'switch', 'radio', 'spinner', 'progress', 'divider', 'link', 'label', 'tooltip'],
    molecules: ['card', 'dialog', 'menu', 'select', 'tabs', 'alert', 'accordion', 'field', 'breadcrumb'],
  };
}
