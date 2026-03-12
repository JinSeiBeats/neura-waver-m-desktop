/**
 * useSelection - Hook for managing selection state in 3D scenes
 * @module @mw/ui-3d/hooks
 */

import { useState, useCallback } from 'react';

export interface UseSelectionOptions<T extends string = string> {
  /** Initial selected items */
  initialSelection?: T[];
  /** Maximum number of items that can be selected */
  maxSelection?: number;
  /** Callback when selection changes */
  onChange?: (selected: T[]) => void;
  /** Whether to allow multi-select */
  multiSelect?: boolean;
}

export interface UseSelectionResult<T extends string = string> {
  /** Currently selected item IDs */
  selected: T[];
  /** Whether a specific item is selected */
  isSelected: (id: T) => boolean;
  /** Select an item */
  select: (id: T) => void;
  /** Deselect an item */
  deselect: (id: T) => void;
  /** Toggle selection of an item */
  toggle: (id: T) => void;
  /** Clear all selections */
  clear: () => void;
  /** Select multiple items */
  selectMultiple: (ids: T[]) => void;
  /** Set selection (replace existing) */
  setSelection: (ids: T[]) => void;
  /** Number of selected items */
  count: number;
  /** Whether any items are selected */
  hasSelection: boolean;
  /** First selected item (for single-select scenarios) */
  primary: T | null;
}

/**
 * useSelection - Manage selection state for 3D nodes/objects
 *
 * @example
 * ```tsx
 * const { selected, isSelected, toggle, clear } = useSelection<string>({
 *   multiSelect: true,
 *   onChange: (selected) => console.log('Selected:', selected),
 * });
 *
 * // In your component:
 * <InteractiveNode
 *   selected={isSelected(node.id)}
 *   onClick={() => toggle(node.id)}
 * />
 * ```
 */
export function useSelection<T extends string = string>(
  options: UseSelectionOptions<T> = {}
): UseSelectionResult<T> {
  const {
    initialSelection = [],
    maxSelection = Infinity,
    onChange,
    multiSelect = false,
  } = options;

  const [selected, setSelected] = useState<T[]>(initialSelection);

  // Check if an item is selected
  const isSelected = useCallback(
    (id: T) => selected.includes(id),
    [selected]
  );

  // Select an item
  const select = useCallback(
    (id: T) => {
      setSelected((prev) => {
        if (prev.includes(id)) return prev;

        let newSelection: T[];

        if (multiSelect) {
          // Multi-select: add to selection
          if (prev.length >= maxSelection) {
            // Remove first item if at max
            newSelection = [...prev.slice(1), id];
          } else {
            newSelection = [...prev, id];
          }
        } else {
          // Single-select: replace selection
          newSelection = [id];
        }

        onChange?.(newSelection);
        return newSelection;
      });
    },
    [multiSelect, maxSelection, onChange]
  );

  // Deselect an item
  const deselect = useCallback(
    (id: T) => {
      setSelected((prev) => {
        if (!prev.includes(id)) return prev;
        const newSelection = prev.filter((item) => item !== id);
        onChange?.(newSelection);
        return newSelection;
      });
    },
    [onChange]
  );

  // Toggle selection
  const toggle = useCallback(
    (id: T) => {
      if (isSelected(id)) {
        deselect(id);
      } else {
        select(id);
      }
    },
    [isSelected, select, deselect]
  );

  // Clear all selections
  const clear = useCallback(() => {
    setSelected([]);
    onChange?.([]);
  }, [onChange]);

  // Select multiple items
  const selectMultiple = useCallback(
    (ids: T[]) => {
      if (!multiSelect) {
        // Single-select: only select the last item
        const id = ids[ids.length - 1];
        if (id) select(id);
        return;
      }

      setSelected((prev) => {
        const newItems = ids.filter((id) => !prev.includes(id));
        const combined = [...prev, ...newItems];
        const limited = combined.slice(-maxSelection);
        onChange?.(limited);
        return limited;
      });
    },
    [multiSelect, maxSelection, select, onChange]
  );

  // Set selection (replace existing)
  const setSelection = useCallback(
    (ids: T[]) => {
      const limited = multiSelect ? ids.slice(0, maxSelection) : ids.slice(0, 1);
      setSelected(limited);
      onChange?.(limited);
    },
    [multiSelect, maxSelection, onChange]
  );

  // Computed values
  const count = selected.length;
  const hasSelection = count > 0;
  const primary = selected[0] ?? null;

  return {
    selected,
    isSelected,
    select,
    deselect,
    toggle,
    clear,
    selectMultiple,
    setSelection,
    count,
    hasSelection,
    primary,
  };
}
