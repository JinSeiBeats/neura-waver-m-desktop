/**
 * Material Design 3 App Bar Component
 *
 * Top app bar for navigation and actions.
 * Supports small, medium, and large variants with scrolling behavior.
 *
 * @module packages/ui-material/molecules/AppBar
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const appBarVariants = cva(
  [
    'flex flex-col',
    'w-full',
    'bg-surface',
    'transition-all duration-200',
  ],
  {
    variants: {
      variant: {
        small: 'h-16',
        medium: 'h-[112px]',
        large: 'h-[152px]',
        centerAligned: 'h-16',
      },
      elevation: {
        flat: '',
        onScroll: 'bg-surface-container shadow-sm',
        raised: 'bg-surface-container shadow-md',
      },
      position: {
        static: '',
        fixed: 'fixed top-0 left-0 right-0 z-40',
        sticky: 'sticky top-0 z-40',
      },
    },
    defaultVariants: {
      variant: 'small',
      elevation: 'flat',
      position: 'static',
    },
  }
);

const appBarContentVariants = cva(
  [
    'flex items-center gap-1',
    'w-full h-16',
    'px-2',
  ],
  {
    variants: {
      variant: {
        small: '',
        medium: '',
        large: '',
        centerAligned: 'justify-center',
      },
    },
    defaultVariants: {
      variant: 'small',
    },
  }
);

const appBarTitleVariants = cva(
  [
    'font-medium text-on-surface',
    'truncate',
  ],
  {
    variants: {
      variant: {
        small: 'text-title-large flex-grow px-2',
        medium: 'text-headline-small px-4',
        large: 'text-headline-medium px-4',
        centerAligned: 'text-title-large',
      },
      expanded: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      {
        variant: 'medium',
        expanded: true,
        className: 'text-headline-small',
      },
      {
        variant: 'large',
        expanded: true,
        className: 'text-headline-medium',
      },
    ],
    defaultVariants: {
      variant: 'small',
      expanded: true,
    },
  }
);

// ============================================================================
// AppBar Root
// ============================================================================

export interface AppBarProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof appBarVariants> {
  /** Navigation icon (usually menu or back) */
  navigationIcon?: React.ReactNode;
  /** Title text */
  title?: string;
  /** Action icons (right side) */
  actions?: React.ReactNode;
  /** Use scroll behavior */
  scrollContainer?: React.RefObject<HTMLElement>;
  /** Collapse on scroll (for medium/large variants) */
  collapseOnScroll?: boolean;
}

/**
 * Material Design 3 App Bar Component
 *
 * @example
 * ```tsx
 * // Small app bar
 * <AppBar
 *   navigationIcon={<IconButton icon={<MenuIcon />} aria-label="Menu" />}
 *   title="Page Title"
 *   actions={
 *     <>
 *       <IconButton icon={<SearchIcon />} aria-label="Search" />
 *       <IconButton icon={<MoreVertIcon />} aria-label="More" />
 *     </>
 *   }
 * />
 *
 * // Center-aligned app bar
 * <AppBar
 *   variant="centerAligned"
 *   navigationIcon={<IconButton icon={<ArrowBackIcon />} aria-label="Back" />}
 *   title="Settings"
 * />
 *
 * // Medium app bar
 * <AppBar
 *   variant="medium"
 *   navigationIcon={<IconButton icon={<MenuIcon />} aria-label="Menu" />}
 *   title="Dashboard"
 *   collapseOnScroll
 * />
 *
 * // Fixed with elevation on scroll
 * <AppBar
 *   position="fixed"
 *   elevation="onScroll"
 *   title="My App"
 * />
 * ```
 */
export const AppBar = React.forwardRef<HTMLElement, AppBarProps>(
  (
    {
      className,
      variant,
      elevation,
      position,
      navigationIcon,
      title,
      actions,
      scrollContainer,
      collapseOnScroll = false,
      children,
      ...props
    },
    ref
  ) => {
    const [isScrolled, setIsScrolled] = React.useState(false);
    const [isCollapsed, setIsCollapsed] = React.useState(false);

    // Handle scroll behavior
    React.useEffect(() => {
      const container = scrollContainer?.current || window;
      const element = scrollContainer?.current;

      const handleScroll = () => {
        const scrollTop = element?.scrollTop ?? window.scrollY;
        setIsScrolled(scrollTop > 0);

        if (collapseOnScroll && (variant === 'medium' || variant === 'large')) {
          const collapseThreshold = variant === 'large' ? 88 : 48;
          setIsCollapsed(scrollTop > collapseThreshold);
        }
      };

      container.addEventListener('scroll', handleScroll, { passive: true });
      return () => container.removeEventListener('scroll', handleScroll);
    }, [scrollContainer, collapseOnScroll, variant]);

    const currentElevation = elevation === 'onScroll' && isScrolled ? 'raised' : elevation;
    const showExpandedTitle = (variant === 'medium' || variant === 'large') && !isCollapsed;

    return (
      <header
        ref={ref}
        className={cn(
          appBarVariants({
            variant: isCollapsed ? 'small' : variant,
            elevation: currentElevation,
            position,
          }),
          className
        )}
        {...props}
      >
        {/* Top row with navigation, title (for small/center), and actions */}
        <div className={cn(appBarContentVariants({ variant }))}>
          {/* Navigation icon */}
          {navigationIcon && (
            <div className="flex-shrink-0">
              {navigationIcon}
            </div>
          )}

          {/* Title (for small and center-aligned variants, or when collapsed) */}
          {title && (variant === 'small' || variant === 'centerAligned' || isCollapsed) && (
            <h1 className={cn(
              appBarTitleVariants({
                variant: variant === 'centerAligned' ? 'centerAligned' : 'small',
              })
            )}>
              {title}
            </h1>
          )}

          {/* Spacer for center-aligned */}
          {variant === 'centerAligned' && (
            <div className="flex-grow" />
          )}

          {/* Actions */}
          {actions && (
            <div className="flex items-center gap-1 flex-shrink-0 ml-auto">
              {actions}
            </div>
          )}
        </div>

        {/* Expanded title for medium/large variants */}
        {showExpandedTitle && title && (
          <div className={cn(
            'flex items-end flex-grow',
            'pb-4',
            variant === 'large' && 'pb-6'
          )}>
            <h1 className={cn(appBarTitleVariants({ variant, expanded: true }))}>
              {title}
            </h1>
          </div>
        )}

        {/* Custom children */}
        {children}
      </header>
    );
  }
);

AppBar.displayName = 'M3AppBar';

// ============================================================================
// BottomAppBar
// ============================================================================

export interface BottomAppBarProps extends React.HTMLAttributes<HTMLElement> {
  /** FAB element */
  fab?: React.ReactNode;
  /** FAB position */
  fabPosition?: 'start' | 'center' | 'end';
  /** FAB is cutout (creates notch) */
  fabCutout?: boolean;
  /** Action icons */
  actions?: React.ReactNode;
}

export const BottomAppBar = React.forwardRef<HTMLElement, BottomAppBarProps>(
  (
    {
      className,
      fab,
      fabPosition = 'end',
      fabCutout = false,
      actions,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <footer
        ref={ref}
        className={cn(
          'fixed bottom-0 left-0 right-0 z-40',
          'flex items-center h-20',
          'bg-surface-container',
          'px-4',
          className
        )}
        {...props}
      >
        {/* Actions on left */}
        {actions && (
          <div className="flex items-center gap-2">
            {actions}
          </div>
        )}

        {/* Spacer */}
        <div className="flex-grow" />

        {/* FAB */}
        {fab && (
          <div className={cn(
            fabPosition === 'start' && 'order-first mr-4',
            fabPosition === 'center' && 'absolute left-1/2 -translate-x-1/2 -top-6',
            fabPosition === 'end' && 'ml-4'
          )}>
            {fab}
          </div>
        )}

        {/* Custom children */}
        {children}
      </footer>
    );
  }
);

BottomAppBar.displayName = 'M3BottomAppBar';

export { appBarVariants, appBarContentVariants, appBarTitleVariants };
export default AppBar;
