/**
 * AI Prompts for Component Code Generation
 */

import type { AIThemeResponse, DesignIntent, ComponentGenerationRequest } from '../types';

/**
 * System prompt for component generation
 */
export const COMPONENT_SYSTEM_PROMPT = `You are a senior React/TypeScript developer specializing in design systems and component libraries.

Your task is to generate production-quality React components following these exact patterns:

**Required Patterns:**
1. Use \`class-variance-authority\` (cva) for variant management
2. Use \`React.forwardRef\` with proper TypeScript generics
3. Include \`displayName\` for debugging
4. Export both the component and its variants function
5. Use \`cn\` utility from '../utils/cn' for class merging
6. Add JSDoc documentation with @example

**Component Structure:**
\`\`\`typescript
import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const componentVariants = cva(
  [/* base classes */],
  {
    variants: { /* variant options */ },
    defaultVariants: { /* defaults */ },
  }
);

export interface ComponentProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof componentVariants> {
  // additional props
}

export const Component = React.forwardRef<HTMLElement, ComponentProps>(
  ({ className, variant, ...props }, ref) => (
    <element
      ref={ref}
      className={cn(componentVariants({ variant, className }))}
      {...props}
    />
  )
);

Component.displayName = 'Component';

export { componentVariants };
export default Component;
\`\`\`

Generate only the TypeScript/React code, no explanations.`;

/**
 * Reference patterns from existing @mw/ui-* packages
 */
export const REFERENCE_PATTERNS: Record<string, string> = {
  button: `// Reference: @mw/ui-fluent Button pattern
const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2',
    'font-semibold text-sm',
    'rounded transition-all duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    'disabled:pointer-events-none disabled:opacity-50',
  ],
  {
    variants: {
      appearance: {
        primary: ['bg-primary text-primary-foreground', 'hover:bg-primary/90', 'active:bg-primary/80'],
        secondary: ['bg-secondary text-secondary-foreground', 'hover:bg-secondary/80'],
        outline: ['bg-transparent border border-border', 'hover:bg-accent/10'],
        ghost: ['bg-transparent', 'hover:bg-accent/10'],
        destructive: ['bg-destructive text-destructive-foreground', 'hover:bg-destructive/90'],
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
      },
    },
    defaultVariants: {
      appearance: 'primary',
      size: 'md',
    },
  }
);`,

  input: `// Reference: Input pattern with label and error states
const inputVariants = cva(
  [
    'flex w-full rounded-md border bg-background px-3 py-2 text-sm',
    'placeholder:text-muted-foreground',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
    'disabled:cursor-not-allowed disabled:opacity-50',
  ],
  {
    variants: {
      size: {
        sm: 'h-8 text-xs',
        md: 'h-10 text-sm',
        lg: 'h-12 text-base',
      },
      variant: {
        default: 'border-border',
        error: 'border-destructive focus-visible:ring-destructive',
      },
    },
    defaultVariants: {
      size: 'md',
      variant: 'default',
    },
  }
);`,

  card: `// Reference: Card with sub-components pattern
const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('rounded-lg border bg-card text-card-foreground shadow-md', className)}
      {...props}
    />
  )
);

const CardHeader = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex flex-col space-y-1.5 p-6', className)} {...props} />
  )
);

const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3 ref={ref} className={cn('text-lg font-semibold leading-none', className)} {...props} />
  )
);`,
};

/**
 * Component specifications for generation
 */
export const COMPONENT_SPECS: Record<
  string,
  {
    type: 'atom' | 'molecule';
    element: string;
    variants: string[];
    additionalProps: string[];
    description: string;
  }
> = {
  // Atoms (13)
  button: {
    type: 'atom',
    element: 'button',
    variants: ['appearance', 'size'],
    additionalProps: ['isLoading', 'icon', 'iconAfter'],
    description: 'Interactive button with multiple appearance and size variants',
  },
  input: {
    type: 'atom',
    element: 'input',
    variants: ['size', 'variant'],
    additionalProps: ['label', 'error', 'helperText'],
    description: 'Text input with label, error state, and helper text',
  },
  badge: {
    type: 'atom',
    element: 'span',
    variants: ['variant', 'size'],
    additionalProps: [],
    description: 'Status indicator badge with semantic variants',
  },
  avatar: {
    type: 'atom',
    element: 'div',
    variants: ['size', 'shape'],
    additionalProps: ['src', 'alt', 'fallback'],
    description: 'User avatar with image and fallback initials',
  },
  checkbox: {
    type: 'atom',
    element: 'input',
    variants: ['size'],
    additionalProps: ['label', 'checked', 'indeterminate'],
    description: 'Checkbox input with label support',
  },
  switch: {
    type: 'atom',
    element: 'button',
    variants: ['size'],
    additionalProps: ['checked', 'label'],
    description: 'Toggle switch for boolean settings',
  },
  radio: {
    type: 'atom',
    element: 'input',
    variants: ['size'],
    additionalProps: ['label', 'value'],
    description: 'Radio button input with label',
  },
  spinner: {
    type: 'atom',
    element: 'div',
    variants: ['size', 'variant'],
    additionalProps: [],
    description: 'Loading spinner indicator',
  },
  progress: {
    type: 'atom',
    element: 'div',
    variants: ['size', 'variant'],
    additionalProps: ['value', 'max', 'indeterminate'],
    description: 'Progress bar indicator',
  },
  divider: {
    type: 'atom',
    element: 'hr',
    variants: ['orientation', 'variant'],
    additionalProps: [],
    description: 'Visual separator divider',
  },
  link: {
    type: 'atom',
    element: 'a',
    variants: ['variant'],
    additionalProps: ['external'],
    description: 'Styled anchor link',
  },
  label: {
    type: 'atom',
    element: 'label',
    variants: ['size'],
    additionalProps: ['required'],
    description: 'Form label with required indicator',
  },
  tooltip: {
    type: 'atom',
    element: 'div',
    variants: ['side', 'align'],
    additionalProps: ['content', 'delayDuration'],
    description: 'Tooltip for additional context',
  },

  // Molecules (9)
  card: {
    type: 'molecule',
    element: 'div',
    variants: ['variant'],
    additionalProps: [],
    description: 'Content container with header, content, and footer sections',
  },
  dialog: {
    type: 'molecule',
    element: 'div',
    variants: ['size'],
    additionalProps: ['open', 'onOpenChange', 'title', 'description'],
    description: 'Modal dialog with overlay and content sections',
  },
  menu: {
    type: 'molecule',
    element: 'div',
    variants: ['align'],
    additionalProps: ['trigger', 'items'],
    description: 'Dropdown menu with trigger and items',
  },
  select: {
    type: 'molecule',
    element: 'div',
    variants: ['size', 'variant'],
    additionalProps: ['options', 'value', 'onChange', 'placeholder'],
    description: 'Dropdown select input',
  },
  tabs: {
    type: 'molecule',
    element: 'div',
    variants: ['variant'],
    additionalProps: ['defaultValue', 'value', 'onValueChange'],
    description: 'Tabbed content navigation',
  },
  alert: {
    type: 'molecule',
    element: 'div',
    variants: ['variant'],
    additionalProps: ['title', 'icon'],
    description: 'Alert message with semantic variants',
  },
  accordion: {
    type: 'molecule',
    element: 'div',
    variants: ['type'],
    additionalProps: ['defaultValue', 'collapsible'],
    description: 'Collapsible content sections',
  },
  field: {
    type: 'molecule',
    element: 'div',
    variants: [],
    additionalProps: ['label', 'error', 'helperText', 'required'],
    description: 'Form field wrapper with label and validation',
  },
  breadcrumb: {
    type: 'molecule',
    element: 'nav',
    variants: ['separator'],
    additionalProps: ['items'],
    description: 'Navigation breadcrumb trail',
  },
};

/**
 * Generate component prompt
 */
export function getComponentPrompt(request: ComponentGenerationRequest): string {
  const spec = COMPONENT_SPECS[request.componentName.toLowerCase()];
  const reference = REFERENCE_PATTERNS[request.componentName.toLowerCase()];

  let prompt = `Generate a ${request.componentName} ${request.componentType} component.

**Component Specification:**
- Name: ${request.componentName}
- Type: ${request.componentType}
- HTML Element: ${spec?.element || 'div'}
- Variants: ${request.variants.join(', ') || spec?.variants.join(', ') || 'appearance, size'}
- Additional Props: ${spec?.additionalProps.join(', ') || 'none'}
- Description: ${spec?.description || request.componentName + ' component'}
`;

  if (reference) {
    prompt += `
**Reference Pattern:**
${reference}
`;
  }

  prompt += `
**Theme Tokens Available:**
\`\`\`json
${JSON.stringify(
  {
    colors: request.theme.colors,
    borderRadius: request.theme.borderRadius,
  },
  null,
  2
)}
\`\`\`

**Design Intent:**
- Visual Style: ${request.designIntent.visualStyle}
- Border Style: ${request.designIntent.borderStyle}
- Shadow Intensity: ${request.designIntent.shadowIntensity}
- Motion: ${request.designIntent.motionPreference}

**Requirements:**
1. Use CVA with these variants: ${request.variants.join(', ')}
2. Use forwardRef with proper TypeScript types
3. Include displayName = '${request.componentName}'
4. Use cn() for className merging
5. Apply theme colors using Tailwind CSS classes (e.g., bg-primary, text-foreground)
6. Add JSDoc with usage example
7. Export both component and variants

Generate ONLY the TypeScript/React code wrapped in \`\`\`tsx ... \`\`\` code block.`;

  return prompt;
}

/**
 * Generate batch component prompt for multiple components
 */
export function getBatchComponentPrompt(
  componentNames: string[],
  theme: AIThemeResponse,
  designIntent: DesignIntent
): string {
  const specs = componentNames.map((name) => {
    const spec = COMPONENT_SPECS[name.toLowerCase()];
    return {
      name,
      ...spec,
    };
  });

  return `Generate ${componentNames.length} React components for a UI package.

**Components to Generate:**
${specs
  .map(
    (s) => `
### ${s.name}
- Type: ${s.type}
- Element: ${s.element}
- Variants: ${s.variants?.join(', ') || 'default'}
- Additional Props: ${s.additionalProps?.join(', ') || 'none'}
- Description: ${s.description}`
  )
  .join('\n')}

**Theme Context:**
- Primary: ${theme.colors.primary}
- Background: ${theme.colors.background}
- Border Radius: ${theme.borderRadius.md}
- Visual Style: ${designIntent.visualStyle}
- Border Style: ${designIntent.borderStyle}

**Output Format:**
Return a JSON array where each element has:
\`\`\`json
{
  "components": [
    {
      "name": "ComponentName",
      "displayName": "ComponentName",
      "description": "Component description",
      "code": "// Full TypeScript/React code here",
      "variants": ["variant1", "variant2"],
      "props": [
        { "name": "propName", "type": "string", "description": "...", "required": false }
      ]
    }
  ]
}
\`\`\`

Generate production-quality code following the CVA + forwardRef pattern.`;
}

/**
 * All available component types for generation
 */
export const ALL_COMPONENT_TYPES = Object.keys(COMPONENT_SPECS);

/**
 * Atom component types
 */
export const ATOM_TYPES = Object.entries(COMPONENT_SPECS)
  .filter(([, spec]) => spec.type === 'atom')
  .map(([name]) => name);

/**
 * Molecule component types
 */
export const MOLECULE_TYPES = Object.entries(COMPONENT_SPECS)
  .filter(([, spec]) => spec.type === 'molecule')
  .map(([name]) => name);
