/**
 * useSelection hook tests
 * @module @mw/ui-3d/hooks
 */

import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSelection } from '../../hooks/useSelection';

describe('useSelection', () => {
  describe('initialization', () => {
    it('should initialize with empty selection by default', () => {
      const { result } = renderHook(() => useSelection());
      expect(result.current.selected).toEqual([]);
      expect(result.current.count).toBe(0);
      expect(result.current.hasSelection).toBe(false);
      expect(result.current.primary).toBeNull();
    });

    it('should initialize with provided initial selection', () => {
      const { result } = renderHook(() =>
        useSelection({ initialSelection: ['a', 'b'] })
      );
      expect(result.current.selected).toEqual(['a', 'b']);
      expect(result.current.count).toBe(2);
      expect(result.current.hasSelection).toBe(true);
      expect(result.current.primary).toBe('a');
    });

    it('should default to single-select mode', () => {
      const { result } = renderHook(() => useSelection());

      act(() => {
        result.current.select('a');
        result.current.select('b');
      });

      // In single-select, selecting b should replace a
      expect(result.current.selected).toEqual(['b']);
    });
  });

  describe('single-select mode', () => {
    it('should select a single item', () => {
      const { result } = renderHook(() => useSelection());

      act(() => {
        result.current.select('item1');
      });

      expect(result.current.selected).toEqual(['item1']);
      expect(result.current.isSelected('item1')).toBe(true);
    });

    it('should replace selection when selecting new item', () => {
      const { result } = renderHook(() => useSelection());

      act(() => {
        result.current.select('item1');
      });

      act(() => {
        result.current.select('item2');
      });

      expect(result.current.selected).toEqual(['item2']);
      expect(result.current.isSelected('item1')).toBe(false);
      expect(result.current.isSelected('item2')).toBe(true);
    });

    it('should not duplicate selection when selecting same item', () => {
      const { result } = renderHook(() => useSelection());

      act(() => {
        result.current.select('item1');
        result.current.select('item1');
      });

      expect(result.current.selected).toEqual(['item1']);
    });

    it('should deselect item', () => {
      const { result } = renderHook(() => useSelection());

      act(() => {
        result.current.select('item1');
      });

      act(() => {
        result.current.deselect('item1');
      });

      expect(result.current.selected).toEqual([]);
      expect(result.current.isSelected('item1')).toBe(false);
    });

    it('should do nothing when deselecting unselected item', () => {
      const { result } = renderHook(() =>
        useSelection({ initialSelection: ['item1'] })
      );

      act(() => {
        result.current.deselect('item2');
      });

      expect(result.current.selected).toEqual(['item1']);
    });
  });

  describe('multi-select mode', () => {
    it('should allow multiple selections', () => {
      const { result } = renderHook(() =>
        useSelection({ multiSelect: true })
      );

      act(() => {
        result.current.select('a');
        result.current.select('b');
        result.current.select('c');
      });

      expect(result.current.selected).toEqual(['a', 'b', 'c']);
      expect(result.current.count).toBe(3);
    });

    it('should respect maxSelection limit', () => {
      const { result } = renderHook(() =>
        useSelection({ multiSelect: true, maxSelection: 2 })
      );

      act(() => {
        result.current.select('a');
        result.current.select('b');
        result.current.select('c');
      });

      // Should remove first item when at max
      expect(result.current.selected).toEqual(['b', 'c']);
      expect(result.current.count).toBe(2);
    });

    it('should deselect individual items', () => {
      const { result } = renderHook(() =>
        useSelection({ multiSelect: true, initialSelection: ['a', 'b', 'c'] })
      );

      act(() => {
        result.current.deselect('b');
      });

      expect(result.current.selected).toEqual(['a', 'c']);
    });

    it('should not duplicate items', () => {
      const { result } = renderHook(() =>
        useSelection({ multiSelect: true })
      );

      act(() => {
        result.current.select('a');
        result.current.select('a');
      });

      expect(result.current.selected).toEqual(['a']);
    });
  });

  describe('toggle', () => {
    it('should select unselected item', () => {
      const { result } = renderHook(() => useSelection());

      act(() => {
        result.current.toggle('item1');
      });

      expect(result.current.isSelected('item1')).toBe(true);
    });

    it('should deselect selected item', () => {
      const { result } = renderHook(() =>
        useSelection({ initialSelection: ['item1'] })
      );

      act(() => {
        result.current.toggle('item1');
      });

      expect(result.current.isSelected('item1')).toBe(false);
    });

    it('should work in multi-select mode', () => {
      const { result } = renderHook(() =>
        useSelection({ multiSelect: true, initialSelection: ['a', 'b'] })
      );

      act(() => {
        result.current.toggle('b');
        result.current.toggle('c');
      });

      expect(result.current.selected).toEqual(['a', 'c']);
    });
  });

  describe('clear', () => {
    it('should clear all selections', () => {
      const { result } = renderHook(() =>
        useSelection({ initialSelection: ['a', 'b', 'c'] })
      );

      act(() => {
        result.current.clear();
      });

      expect(result.current.selected).toEqual([]);
      expect(result.current.count).toBe(0);
      expect(result.current.hasSelection).toBe(false);
    });

    it('should do nothing when already empty', () => {
      const { result } = renderHook(() => useSelection());

      act(() => {
        result.current.clear();
      });

      expect(result.current.selected).toEqual([]);
    });
  });

  describe('selectMultiple', () => {
    it('should select multiple items in multi-select mode', () => {
      const { result } = renderHook(() =>
        useSelection({ multiSelect: true })
      );

      act(() => {
        result.current.selectMultiple(['a', 'b', 'c']);
      });

      expect(result.current.selected).toEqual(['a', 'b', 'c']);
    });

    it('should add to existing selection', () => {
      const { result } = renderHook(() =>
        useSelection({ multiSelect: true, initialSelection: ['a'] })
      );

      act(() => {
        result.current.selectMultiple(['b', 'c']);
      });

      expect(result.current.selected).toEqual(['a', 'b', 'c']);
    });

    it('should not duplicate existing items', () => {
      const { result } = renderHook(() =>
        useSelection({ multiSelect: true, initialSelection: ['a', 'b'] })
      );

      act(() => {
        result.current.selectMultiple(['b', 'c']);
      });

      expect(result.current.selected).toEqual(['a', 'b', 'c']);
    });

    it('should only select last item in single-select mode', () => {
      const { result } = renderHook(() => useSelection());

      act(() => {
        result.current.selectMultiple(['a', 'b', 'c']);
      });

      expect(result.current.selected).toEqual(['c']);
    });

    it('should respect maxSelection when adding multiple', () => {
      const { result } = renderHook(() =>
        useSelection({ multiSelect: true, maxSelection: 3, initialSelection: ['a'] })
      );

      act(() => {
        result.current.selectMultiple(['b', 'c', 'd', 'e']);
      });

      // Should keep last 3
      expect(result.current.selected).toHaveLength(3);
    });
  });

  describe('setSelection', () => {
    it('should replace entire selection', () => {
      const { result } = renderHook(() =>
        useSelection({ multiSelect: true, initialSelection: ['a', 'b'] })
      );

      act(() => {
        result.current.setSelection(['x', 'y', 'z']);
      });

      expect(result.current.selected).toEqual(['x', 'y', 'z']);
    });

    it('should respect maxSelection', () => {
      const { result } = renderHook(() =>
        useSelection({ multiSelect: true, maxSelection: 2 })
      );

      act(() => {
        result.current.setSelection(['a', 'b', 'c', 'd']);
      });

      expect(result.current.selected).toEqual(['a', 'b']);
    });

    it('should only keep first item in single-select mode', () => {
      const { result } = renderHook(() => useSelection());

      act(() => {
        result.current.setSelection(['a', 'b', 'c']);
      });

      expect(result.current.selected).toEqual(['a']);
    });
  });

  describe('onChange callback', () => {
    it('should call onChange when selection changes via select', () => {
      const onChange = vi.fn();
      const { result } = renderHook(() =>
        useSelection({ onChange })
      );

      act(() => {
        result.current.select('a');
      });

      expect(onChange).toHaveBeenCalledWith(['a']);
    });

    it('should call onChange when selection changes via deselect', () => {
      const onChange = vi.fn();
      const { result } = renderHook(() =>
        useSelection({ onChange, initialSelection: ['a'] })
      );

      act(() => {
        result.current.deselect('a');
      });

      expect(onChange).toHaveBeenCalledWith([]);
    });

    it('should call onChange when selection changes via toggle', () => {
      const onChange = vi.fn();
      const { result } = renderHook(() =>
        useSelection({ onChange })
      );

      act(() => {
        result.current.toggle('a');
      });

      expect(onChange).toHaveBeenCalledWith(['a']);
    });

    it('should call onChange when selection cleared', () => {
      const onChange = vi.fn();
      const { result } = renderHook(() =>
        useSelection({ onChange, initialSelection: ['a', 'b'] })
      );

      act(() => {
        result.current.clear();
      });

      expect(onChange).toHaveBeenCalledWith([]);
    });

    it('should not call onChange when selecting already selected item', () => {
      const onChange = vi.fn();
      const { result } = renderHook(() =>
        useSelection({ onChange, initialSelection: ['a'] })
      );

      act(() => {
        result.current.select('a');
      });

      // Should not be called since selection didn't change
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('computed values', () => {
    it('should correctly compute count', () => {
      const { result } = renderHook(() =>
        useSelection({ multiSelect: true })
      );

      expect(result.current.count).toBe(0);

      act(() => {
        result.current.select('a');
      });
      expect(result.current.count).toBe(1);

      act(() => {
        result.current.select('b');
      });
      expect(result.current.count).toBe(2);
    });

    it('should correctly compute hasSelection', () => {
      const { result } = renderHook(() => useSelection());

      expect(result.current.hasSelection).toBe(false);

      act(() => {
        result.current.select('a');
      });
      expect(result.current.hasSelection).toBe(true);

      act(() => {
        result.current.clear();
      });
      expect(result.current.hasSelection).toBe(false);
    });

    it('should correctly compute primary', () => {
      const { result } = renderHook(() =>
        useSelection({ multiSelect: true })
      );

      expect(result.current.primary).toBeNull();

      act(() => {
        result.current.select('a');
      });
      expect(result.current.primary).toBe('a');

      act(() => {
        result.current.select('b');
      });
      expect(result.current.primary).toBe('a'); // Still first item
    });
  });

  describe('isSelected', () => {
    it('should return true for selected items', () => {
      const { result } = renderHook(() =>
        useSelection({ multiSelect: true, initialSelection: ['a', 'b'] })
      );

      expect(result.current.isSelected('a')).toBe(true);
      expect(result.current.isSelected('b')).toBe(true);
    });

    it('should return false for unselected items', () => {
      const { result } = renderHook(() =>
        useSelection({ initialSelection: ['a'] })
      );

      expect(result.current.isSelected('b')).toBe(false);
      expect(result.current.isSelected('c')).toBe(false);
    });
  });
});
