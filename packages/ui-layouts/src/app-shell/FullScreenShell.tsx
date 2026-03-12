/**
 * Full Screen Shell Layout
 *
 * Immersive full-screen layout with minimal chrome.
 * Perfect for media apps, editors, and focused experiences.
 *
 * @module packages/ui-layouts/app-shell/FullScreenShell
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { X, Maximize2, Minimize2 } from 'lucide-react';
import { cn } from '../utils/cn';
import type { BaseLayoutProps } from '../types';

const fullScreenShellVariants = cva(
  'min-h-screen flex flex-col bg-background',
  {
    variants: {
      theme: {
        default: '',
        dark: 'dark bg-slate-950 text-white',
        immersive: 'bg-black text-white',
      },
      toolbar: {
        hidden: '[&_.shell-toolbar]:hidden',
        visible: '[&_.shell-toolbar]:flex',
        hover: '[&_.shell-toolbar]:opacity-0 hover:[&_.shell-toolbar]:opacity-100 [&_.shell-toolbar]:transition-opacity',
        auto: '[&_.shell-toolbar]:opacity-0 group-hover:[&_.shell-toolbar]:opacity-100 [&_.shell-toolbar]:transition-opacity',
      },
    },
    defaultVariants: {
      theme: 'default',
      toolbar: 'visible',
    },
  }
);

export interface FullScreenShellProps
  extends BaseLayoutProps,
    VariantProps<typeof fullScreenShellVariants> {
  /** Title displayed in toolbar */
  title?: string;
  /** Toolbar left content */
  toolbarLeft?: React.ReactNode;
  /** Toolbar center content */
  toolbarCenter?: React.ReactNode;
  /** Toolbar right content */
  toolbarRight?: React.ReactNode;
  /** Close button handler */
  onClose?: () => void;
  /** Toggle fullscreen handler */
  onToggleFullscreen?: () => void;
  /** Whether currently in fullscreen */
  isFullscreen?: boolean;
  /** Show close button */
  showClose?: boolean;
  /** Show fullscreen toggle */
  showFullscreenToggle?: boolean;
  /** Status bar content */
  statusBar?: React.ReactNode;
  /** Toolbar position */
  toolbarPosition?: 'top' | 'bottom';
}

/**
 * Full Screen Shell Layout Component
 *
 * @example
 * ```tsx
 * <FullScreenShell
 *   title="Video Editor"
 *   toolbar="hover"
 *   theme="dark"
 *   onClose={() => navigate('/')}
 *   toolbarLeft={<Breadcrumb />}
 *   toolbarRight={<ExportButton />}
 *   statusBar={<Timeline />}
 * >
 *   <VideoCanvas />
 * </FullScreenShell>
 * ```
 */
export const FullScreenShell = React.forwardRef<HTMLDivElement, FullScreenShellProps>(
  (
    {
      children,
      className,
      header,
      footer,
      theme,
      toolbar,
      title,
      toolbarLeft,
      toolbarCenter,
      toolbarRight,
      onClose,
      onToggleFullscreen,
      isFullscreen = false,
      showClose = true,
      showFullscreenToggle = true,
      statusBar,
      toolbarPosition = 'top',
      ...props
    },
    ref
  ) => {
    const [isToolbarVisible, setToolbarVisible] = React.useState(true);

    // Auto-hide toolbar after inactivity
    React.useEffect(() => {
      if (toolbar !== 'auto') return;

      let timeout: NodeJS.Timeout;
      const handleActivity = () => {
        setToolbarVisible(true);
        clearTimeout(timeout);
        timeout = setTimeout(() => setToolbarVisible(false), 3000);
      };

      window.addEventListener('mousemove', handleActivity);
      window.addEventListener('keydown', handleActivity);

      return () => {
        clearTimeout(timeout);
        window.removeEventListener('mousemove', handleActivity);
        window.removeEventListener('keydown', handleActivity);
      };
    }, [toolbar]);

    const ToolbarComponent = (
      <div
        className={cn(
          'shell-toolbar h-12 items-center justify-between px-4 border-b bg-background/95 backdrop-blur',
          toolbarPosition === 'bottom' && 'border-b-0 border-t',
          toolbar === 'auto' && !isToolbarVisible && 'opacity-0'
        )}
      >
        {/* Left section */}
        <div className="flex items-center gap-4">
          {showClose && onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-md hover:bg-muted transition-colors"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          {title && <span className="font-medium">{title}</span>}
          {toolbarLeft}
        </div>

        {/* Center section */}
        {toolbarCenter && (
          <div className="flex-1 flex justify-center">{toolbarCenter}</div>
        )}

        {/* Right section */}
        <div className="flex items-center gap-4">
          {toolbarRight}
          {showFullscreenToggle && onToggleFullscreen && (
            <button
              onClick={onToggleFullscreen}
              className="p-2 rounded-md hover:bg-muted transition-colors"
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      </div>
    );

    return (
      <div
        ref={ref}
        className={cn(
          fullScreenShellVariants({ theme, toolbar }),
          'group',
          className
        )}
        {...props}
      >
        {/* Toolbar (top) */}
        {toolbarPosition === 'top' && ToolbarComponent}

        {/* Custom Header */}
        {header}

        {/* Main Content */}
        <main className="flex-1 relative overflow-hidden">{children}</main>

        {/* Custom Footer */}
        {footer}

        {/* Status Bar */}
        {statusBar && (
          <div className="shell-statusbar border-t bg-background px-4 py-2">
            {statusBar}
          </div>
        )}

        {/* Toolbar (bottom) */}
        {toolbarPosition === 'bottom' && ToolbarComponent}
      </div>
    );
  }
);

FullScreenShell.displayName = 'FullScreenShell';

export default FullScreenShell;
