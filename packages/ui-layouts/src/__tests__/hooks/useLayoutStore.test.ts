import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLayoutStore } from '../../hooks/useLayoutStore';

describe('useLayoutStore', () => {
  beforeEach(() => {
    // Reset the store state before each test
    const { result } = renderHook(() => useLayoutStore());
    act(() => {
      result.current.setSidebarCollapsed(false);
    });
  });

  it('should return sidebarCollapsed state', () => {
    const { result } = renderHook(() => useLayoutStore());

    expect(typeof result.current.sidebarCollapsed).toBe('boolean');
  });

  it('should return toggleSidebar function', () => {
    const { result } = renderHook(() => useLayoutStore());

    expect(typeof result.current.toggleSidebar).toBe('function');
  });

  it('should return setSidebarCollapsed function', () => {
    const { result } = renderHook(() => useLayoutStore());

    expect(typeof result.current.setSidebarCollapsed).toBe('function');
  });

  it('should toggle sidebar state', () => {
    const { result } = renderHook(() => useLayoutStore());

    const initialState = result.current.sidebarCollapsed;

    act(() => {
      result.current.toggleSidebar();
    });

    expect(result.current.sidebarCollapsed).toBe(!initialState);
  });

  it('should set sidebar collapsed to true', () => {
    const { result } = renderHook(() => useLayoutStore());

    act(() => {
      result.current.setSidebarCollapsed(true);
    });

    expect(result.current.sidebarCollapsed).toBe(true);
  });

  it('should set sidebar collapsed to false', () => {
    const { result } = renderHook(() => useLayoutStore());

    act(() => {
      result.current.setSidebarCollapsed(true);
      result.current.setSidebarCollapsed(false);
    });

    expect(result.current.sidebarCollapsed).toBe(false);
  });

  it('should persist state across multiple hook calls', () => {
    const { result: result1 } = renderHook(() => useLayoutStore());

    act(() => {
      result1.current.setSidebarCollapsed(true);
    });

    const { result: result2 } = renderHook(() => useLayoutStore());

    expect(result2.current.sidebarCollapsed).toBe(true);
  });

  it('should toggle multiple times correctly', () => {
    const { result } = renderHook(() => useLayoutStore());

    act(() => {
      result.current.setSidebarCollapsed(false);
    });

    // Toggle 3 times
    act(() => {
      result.current.toggleSidebar();
    });
    expect(result.current.sidebarCollapsed).toBe(true);

    act(() => {
      result.current.toggleSidebar();
    });
    expect(result.current.sidebarCollapsed).toBe(false);

    act(() => {
      result.current.toggleSidebar();
    });
    expect(result.current.sidebarCollapsed).toBe(true);
  });
});
