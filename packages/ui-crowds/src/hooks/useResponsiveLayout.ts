"use client";

import { useState, useEffect, useCallback, useMemo } from "react";

/**
 * Responsive Breakpoint System
 *
 * Breakpoints designed for fluid transition from PWA → Desktop → Ultra-wide
 * The key insight: switch to PWA when main content would be smaller than marketing sidebar width
 */

export const BREAKPOINTS = {
  /** Mobile/PWA mode - full width with drawers */
  mobile: 768,
  /** Tablet - 2 column, hide marketing sidebar */
  tablet: 1024,
  /** Desktop - full 3 column layout */
  desktop: 1280,
  /** Wide screens - fluid with larger max-widths */
  wide: 1440,
  /** Ultra-wide - centered container with max-width */
  ultrawide: 1920,
} as const;

/**
 * Layout modes based on screen width
 */
export type LayoutMode = "mobile" | "tablet" | "desktop" | "wide" | "ultrawide";

/**
 * Grid configuration for each layout mode
 */
export interface GridConfig {
  /** CSS grid-template-columns value */
  columns: string;
  /** Gap between columns in pixels */
  gap: number;
  /** Padding around the grid in pixels */
  padding: number;
  /** Maximum container width (0 = no max) */
  maxWidth: number;
  /** Whether to show left sidebar */
  showLeftSidebar: boolean;
  /** Whether to show right sidebar */
  showRightSidebar: boolean;
  /** Whether to use drawer mode for sidebars */
  useDrawers: boolean;
}

/**
 * Grid configurations for each layout mode
 */
export const GRID_CONFIGS: Record<LayoutMode, GridConfig> = {
  mobile: {
    columns: "1fr",
    gap: 0,
    padding: 0,
    maxWidth: 0,
    showLeftSidebar: false,
    showRightSidebar: false,
    useDrawers: true,
  },
  tablet: {
    columns: "minmax(240px, 280px) 1fr",
    gap: 24,
    padding: 24,
    maxWidth: 0,
    showLeftSidebar: true,
    showRightSidebar: false,
    useDrawers: false,
  },
  desktop: {
    columns: "minmax(240px, 280px) 1fr minmax(280px, 320px)",
    gap: 24,
    padding: 24,
    maxWidth: 0,
    showLeftSidebar: true,
    showRightSidebar: true,
    useDrawers: false,
  },
  wide: {
    columns: "minmax(260px, 300px) 1fr minmax(300px, 360px)",
    gap: 24,
    padding: 24,
    maxWidth: 1800,
    showLeftSidebar: true,
    showRightSidebar: true,
    useDrawers: false,
  },
  ultrawide: {
    columns: "320px 1fr 400px",
    gap: 32,
    padding: 32,
    maxWidth: 2200,
    showLeftSidebar: true,
    showRightSidebar: true,
    useDrawers: false,
  },
};

/**
 * Sidebar width constants
 */
export const SIDEBAR_WIDTHS = {
  left: {
    min: 240,
    default: 280,
    max: 320,
  },
  right: {
    min: 280,
    default: 320,
    max: 400,
  },
  /** Minimum width for main content before switching to mobile */
  mainContentMin: 320,
} as const;

export interface UseResponsiveLayoutReturn {
  /** Current layout mode */
  layoutMode: LayoutMode;
  /** Current grid configuration */
  gridConfig: GridConfig;
  /** Whether in mobile/PWA mode */
  isMobile: boolean;
  /** Whether in tablet mode */
  isTablet: boolean;
  /** Whether in any desktop mode (desktop, wide, ultrawide) */
  isDesktop: boolean;
  /** Whether in wide mode */
  isWide: boolean;
  /** Whether in ultrawide mode */
  isUltrawide: boolean;
  /** Current viewport width */
  viewportWidth: number;
  /** CSS styles for the grid container */
  gridStyles: React.CSSProperties;
  /** CSS class string for responsive visibility */
  responsiveClass: string;
}

/**
 * Hook for responsive layout management
 * Provides consistent breakpoint detection and grid configuration
 */
export function useResponsiveLayout(): UseResponsiveLayoutReturn {
  // Default to 0 on SSR to prevent layout mismatch - will update on mount
  // This ensures CSS media queries control initial render, then JS takes over
  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 0,
  );

  // Track if we've mounted (for SSR safety)
  const [hasMounted, setHasMounted] = useState(false);

  // Determine layout mode based on viewport width
  // Default to 'mobile' when viewport is 0 (SSR) to let CSS control initial render
  const layoutMode = useMemo((): LayoutMode => {
    if (viewportWidth === 0) return "mobile"; // SSR safety - let CSS handle it
    if (viewportWidth < BREAKPOINTS.mobile) return "mobile";
    if (viewportWidth < BREAKPOINTS.tablet) return "tablet";
    if (viewportWidth < BREAKPOINTS.wide) return "desktop";
    if (viewportWidth < BREAKPOINTS.ultrawide) return "wide";
    return "ultrawide";
  }, [viewportWidth]);

  // Get grid configuration for current mode
  const gridConfig = useMemo(() => GRID_CONFIGS[layoutMode], [layoutMode]);

  // Derived boolean states
  const isMobile = layoutMode === "mobile";
  const isTablet = layoutMode === "tablet";
  const isDesktop =
    layoutMode === "desktop" ||
    layoutMode === "wide" ||
    layoutMode === "ultrawide";
  const isWide = layoutMode === "wide" || layoutMode === "ultrawide";
  const isUltrawide = layoutMode === "ultrawide";

  // Generate CSS styles for grid container
  const gridStyles = useMemo((): React.CSSProperties => {
    const config = gridConfig;
    const styles: React.CSSProperties = {
      display: "grid",
      gridTemplateColumns: config.columns,
      gap: `${config.gap}px`,
      padding: `${config.padding}px`,
      width: "100%",
    };

    if (config.maxWidth > 0) {
      styles.maxWidth = `${config.maxWidth}px`;
      styles.margin = "0 auto";
    }

    return styles;
  }, [gridConfig]);

  // Generate responsive class string
  const responsiveClass = useMemo(() => {
    return `layout-${layoutMode}`;
  }, [layoutMode]);

  // Handle window resize
  const handleResize = useCallback(() => {
    setViewportWidth(window.innerWidth);
  }, []);

  // Set up resize listener and handle initial mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Set initial value immediately on mount
    setViewportWidth(window.innerWidth);
    setHasMounted(true);

    // Add resize listener with debounce for performance
    let timeoutId: NodeJS.Timeout;
    const debouncedResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(handleResize, 100);
    };

    window.addEventListener("resize", debouncedResize);
    return () => {
      window.removeEventListener("resize", debouncedResize);
      clearTimeout(timeoutId);
    };
  }, [handleResize]);

  return {
    layoutMode,
    gridConfig,
    isMobile,
    isTablet,
    isDesktop,
    isWide,
    isUltrawide,
    viewportWidth,
    gridStyles,
    responsiveClass,
  };
}

/**
 * Simple hook for just checking if mobile
 * Lightweight alternative when full layout info isn't needed
 */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined"
      ? window.innerWidth < BREAKPOINTS.mobile
      : false,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkMobile = () => {
      setIsMobile(window.innerWidth < BREAKPOINTS.mobile);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return isMobile;
}

/**
 * Hook for fluid main content width calculation
 * Returns the calculated main content width based on viewport and sidebar visibility
 */
export function useMainContentWidth(
  showLeftSidebar: boolean = true,
  showRightSidebar: boolean = true,
): number {
  const { viewportWidth, gridConfig } = useResponsiveLayout();

  return useMemo(() => {
    if (gridConfig.useDrawers) {
      // Mobile mode - full width
      return viewportWidth;
    }

    let availableWidth = viewportWidth - gridConfig.padding * 2;

    if (showLeftSidebar) {
      availableWidth -= SIDEBAR_WIDTHS.left.default + gridConfig.gap;
    }

    if (showRightSidebar) {
      availableWidth -= SIDEBAR_WIDTHS.right.default + gridConfig.gap;
    }

    return Math.max(availableWidth, SIDEBAR_WIDTHS.mainContentMin);
  }, [viewportWidth, gridConfig, showLeftSidebar, showRightSidebar]);
}

export default useResponsiveLayout;
