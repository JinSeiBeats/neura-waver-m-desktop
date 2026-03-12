/**
 * useHover hook tests
 * @module @mw/ui-3d/hooks
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useHover, useHoverHistory } from '../../hooks/useHover';

describe('useHover', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('initialization', () => {
    it('should initialize with null hovered state', () => {
      const { result } = renderHook(() => useHover());
      expect(result.current.hovered).toBeNull();
    });

    it('should provide isHovered function', () => {
      const { result } = renderHook(() => useHover());
      expect(typeof result.current.isHovered).toBe('function');
    });

    it('should provide handler functions', () => {
      const { result } = renderHook(() => useHover());
      expect(typeof result.current.onPointerEnter).toBe('function');
      expect(typeof result.current.onPointerLeave).toBe('function');
      expect(typeof result.current.setHovered).toBe('function');
      expect(typeof result.current.clear).toBe('function');
    });
  });

  describe('basic hover state', () => {
    it('should set hovered item on pointer enter', () => {
      const { result } = renderHook(() => useHover());

      act(() => {
        result.current.onPointerEnter('item1');
      });

      expect(result.current.hovered).toBe('item1');
    });

    it('should clear hovered item on pointer leave', () => {
      const { result } = renderHook(() => useHover({ leaveDelay: 0 }));

      act(() => {
        result.current.onPointerEnter('item1');
      });

      act(() => {
        result.current.onPointerLeave('item1');
      });

      expect(result.current.hovered).toBeNull();
    });

    it('should report correct isHovered state', () => {
      const { result } = renderHook(() => useHover());

      act(() => {
        result.current.onPointerEnter('item1');
      });

      expect(result.current.isHovered('item1')).toBe(true);
      expect(result.current.isHovered('item2')).toBe(false);
    });

    it('should allow direct setHovered', () => {
      const { result } = renderHook(() => useHover());

      act(() => {
        result.current.setHovered('item1');
      });

      expect(result.current.hovered).toBe('item1');
    });

    it('should allow setting to null via setHovered', () => {
      const { result } = renderHook(() => useHover());

      act(() => {
        result.current.setHovered('item1');
      });

      act(() => {
        result.current.setHovered(null);
      });

      expect(result.current.hovered).toBeNull();
    });
  });

  describe('enter delay', () => {
    it('should delay hover state with enterDelay', () => {
      const { result } = renderHook(() => useHover({ enterDelay: 100 }));

      act(() => {
        result.current.onPointerEnter('item1');
      });

      // Should not be hovered yet
      expect(result.current.hovered).toBeNull();

      act(() => {
        vi.advanceTimersByTime(100);
      });

      expect(result.current.hovered).toBe('item1');
    });

    it('should cancel delayed hover on quick leave', () => {
      const { result } = renderHook(() => useHover({ enterDelay: 100, leaveDelay: 0 }));

      act(() => {
        result.current.onPointerEnter('item1');
      });

      act(() => {
        vi.advanceTimersByTime(50);
        result.current.onPointerLeave('item1');
      });

      act(() => {
        vi.advanceTimersByTime(100);
      });

      expect(result.current.hovered).toBeNull();
    });

    it('should set immediately with enterDelay=0', () => {
      const { result } = renderHook(() => useHover({ enterDelay: 0 }));

      act(() => {
        result.current.onPointerEnter('item1');
      });

      expect(result.current.hovered).toBe('item1');
    });
  });

  describe('leave delay', () => {
    it('should delay clearing hover with leaveDelay', () => {
      const { result } = renderHook(() => useHover({ leaveDelay: 100 }));

      act(() => {
        result.current.onPointerEnter('item1');
      });

      act(() => {
        result.current.onPointerLeave('item1');
      });

      // Should still be hovered
      expect(result.current.hovered).toBe('item1');

      act(() => {
        vi.advanceTimersByTime(100);
      });

      expect(result.current.hovered).toBeNull();
    });

    it('should cancel delayed clear on quick re-enter', () => {
      const { result } = renderHook(() => useHover({ leaveDelay: 100 }));

      act(() => {
        result.current.onPointerEnter('item1');
      });

      act(() => {
        result.current.onPointerLeave('item1');
      });

      act(() => {
        vi.advanceTimersByTime(50);
        result.current.onPointerEnter('item1');
      });

      act(() => {
        vi.advanceTimersByTime(100);
      });

      // Should still be hovered because re-entry cancelled leave
      expect(result.current.hovered).toBe('item1');
    });

    it('should not clear if different item left', () => {
      const { result } = renderHook(() => useHover({ leaveDelay: 0 }));

      act(() => {
        result.current.onPointerEnter('item1');
      });

      act(() => {
        result.current.onPointerLeave('item2'); // Different item
      });

      // Should still be hovered because item1 is still hovered
      expect(result.current.hovered).toBe('item1');
    });
  });

  describe('clear', () => {
    it('should immediately clear hover state', () => {
      const { result } = renderHook(() => useHover({ leaveDelay: 100 }));

      act(() => {
        result.current.onPointerEnter('item1');
      });

      act(() => {
        result.current.clear();
      });

      expect(result.current.hovered).toBeNull();
    });

    it('should cancel pending timeouts', () => {
      const { result } = renderHook(() => useHover({ enterDelay: 100 }));

      act(() => {
        result.current.onPointerEnter('item1');
      });

      act(() => {
        result.current.clear();
      });

      act(() => {
        vi.advanceTimersByTime(200);
      });

      // Should remain null because timeout was cancelled
      expect(result.current.hovered).toBeNull();
    });
  });

  describe('getHandlers', () => {
    it('should return handler functions for a specific ID', () => {
      const { result } = renderHook(() => useHover());

      const handlers = result.current.getHandlers('item1');

      expect(typeof handlers.onPointerEnter).toBe('function');
      expect(typeof handlers.onPointerLeave).toBe('function');
    });

    it('should work correctly when handlers are called', () => {
      const { result } = renderHook(() => useHover({ leaveDelay: 0 }));

      const handlers = result.current.getHandlers('item1');

      act(() => {
        handlers.onPointerEnter();
      });

      expect(result.current.hovered).toBe('item1');

      act(() => {
        handlers.onPointerLeave();
      });

      expect(result.current.hovered).toBeNull();
    });
  });

  describe('onChange callback', () => {
    it('should call onChange when hover changes via pointer enter', () => {
      const onChange = vi.fn();
      const { result } = renderHook(() => useHover({ onChange }));

      act(() => {
        result.current.onPointerEnter('item1');
      });

      expect(onChange).toHaveBeenCalledWith('item1');
    });

    it('should call onChange when hover changes via pointer leave', () => {
      const onChange = vi.fn();
      const { result } = renderHook(() => useHover({ onChange, leaveDelay: 0 }));

      act(() => {
        result.current.onPointerEnter('item1');
      });

      onChange.mockClear();

      act(() => {
        result.current.onPointerLeave('item1');
      });

      expect(onChange).toHaveBeenCalledWith(null);
    });

    it('should call onChange when hover changes via setHovered', () => {
      const onChange = vi.fn();
      const { result } = renderHook(() => useHover({ onChange }));

      act(() => {
        result.current.setHovered('item1');
      });

      expect(onChange).toHaveBeenCalledWith('item1');
    });

    it('should call onChange when cleared', () => {
      const onChange = vi.fn();
      const { result } = renderHook(() => useHover({ onChange }));

      act(() => {
        result.current.setHovered('item1');
      });

      onChange.mockClear();

      act(() => {
        result.current.clear();
      });

      expect(onChange).toHaveBeenCalledWith(null);
    });

    it('should call onChange after delay', () => {
      const onChange = vi.fn();
      const { result } = renderHook(() => useHover({ onChange, enterDelay: 100 }));

      act(() => {
        result.current.onPointerEnter('item1');
      });

      expect(onChange).not.toHaveBeenCalled();

      act(() => {
        vi.advanceTimersByTime(100);
      });

      expect(onChange).toHaveBeenCalledWith('item1');
    });
  });
});

describe('useHoverHistory', () => {
  describe('initialization', () => {
    it('should initialize with null current', () => {
      const { result } = renderHook(() => useHoverHistory());
      expect(result.current.current).toBeNull();
    });

    it('should initialize with null previous', () => {
      const { result } = renderHook(() => useHoverHistory());
      expect(result.current.previous).toBeNull();
    });

    it('should initialize with empty history', () => {
      const { result } = renderHook(() => useHoverHistory());
      expect(result.current.history).toEqual([]);
    });
  });

  describe('tracking hover history', () => {
    it('should track current hovered item', () => {
      const { result } = renderHook(() => useHoverHistory());

      act(() => {
        result.current.setCurrent('item1');
      });

      expect(result.current.current).toBe('item1');
    });

    it('should track previous item when changing hover', () => {
      const { result } = renderHook(() => useHoverHistory());

      act(() => {
        result.current.setCurrent('item1');
      });

      act(() => {
        result.current.setCurrent('item2');
      });

      expect(result.current.current).toBe('item2');
      expect(result.current.previous).toBe('item1');
    });

    it('should maintain history', () => {
      const { result } = renderHook(() => useHoverHistory());

      act(() => {
        result.current.setCurrent('item1');
      });

      act(() => {
        result.current.setCurrent('item2');
      });

      act(() => {
        result.current.setCurrent('item3');
      });

      expect(result.current.history).toContain('item1');
      expect(result.current.history).toContain('item2');
    });

    it('should not add to history when setting same item', () => {
      const { result } = renderHook(() => useHoverHistory());

      act(() => {
        result.current.setCurrent('item1');
      });

      act(() => {
        result.current.setCurrent('item1');
      });

      expect(result.current.history).toEqual([]);
    });

    it('should not add null to history when clearing', () => {
      const { result } = renderHook(() => useHoverHistory());

      act(() => {
        result.current.setCurrent('item1');
      });

      act(() => {
        result.current.setCurrent(null);
      });

      // item1 should be in history
      expect(result.current.history).toContain('item1');
      expect(result.current.current).toBeNull();
    });
  });

  describe('maxHistory limit', () => {
    it('should respect maxHistory parameter', () => {
      const { result } = renderHook(() => useHoverHistory(2));

      act(() => {
        result.current.setCurrent('item1');
      });

      act(() => {
        result.current.setCurrent('item2');
      });

      act(() => {
        result.current.setCurrent('item3');
      });

      act(() => {
        result.current.setCurrent('item4');
      });

      // History should only contain last 2 items
      expect(result.current.history).toHaveLength(2);
    });

    it('should use default maxHistory of 5', () => {
      const { result } = renderHook(() => useHoverHistory());

      // Set 7 items
      for (let i = 1; i <= 7; i++) {
        act(() => {
          result.current.setCurrent(`item${i}`);
        });
      }

      // History should contain at most 5 items
      expect(result.current.history.length).toBeLessThanOrEqual(5);
    });
  });
});
