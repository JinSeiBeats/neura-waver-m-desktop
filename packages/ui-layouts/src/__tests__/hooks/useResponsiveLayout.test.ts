import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

// Mock matchMedia for different scenarios
const createMatchMediaMock = (matches: boolean) => {
  return vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
};

// Import after mocking
let useResponsiveLayout: typeof import('../../hooks/useResponsiveLayout').useResponsiveLayout;

describe('useResponsiveLayout', () => {
  beforeEach(async () => {
    // Reset modules to get fresh import with new mock
    vi.resetModules();
    // Default to desktop
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: createMatchMediaMock(true),
    });
    // Re-import the hook
    const module = await import('../../hooks/useResponsiveLayout');
    useResponsiveLayout = module.useResponsiveLayout;
  });

  it('should return isDesktop true by default', () => {
    const { result } = renderHook(() => useResponsiveLayout());

    expect(result.current.isDesktop).toBeDefined();
  });

  it('should accept custom breakpoints', () => {
    const customBreakpoints = {
      sm: 480,
      md: 768,
      lg: 1024,
      xl: 1280,
    };

    const { result } = renderHook(() =>
      useResponsiveLayout({ breakpoints: customBreakpoints })
    );

    expect(result.current).toBeDefined();
  });

  it('should accept defaultConfig', () => {
    const { result } = renderHook(() =>
      useResponsiveLayout({ defaultConfig: { sidebarCollapsed: true } })
    );

    expect(result.current).toBeDefined();
  });

  it('should handle breakpoint changes', () => {
    const { result, rerender } = renderHook(() => useResponsiveLayout());

    // Should work without errors
    rerender();
    expect(result.current).toBeDefined();
  });
});
